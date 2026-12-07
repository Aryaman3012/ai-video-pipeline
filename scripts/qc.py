#!/usr/bin/env python3
"""Quality checks driven by a job file (templates/job.json).

  qc.py clips  <job.json>   source clips: sharpness, audio clipping, script match, artifact strips
  qc.py render <job.json>   deliverables: spec, loudness, black video, flash frames, transition strips
  qc.py --selftest

Writes results back into the job file and images into <job dir>/qc/. Only this script
sets a deliverable's "passes". Strips still need a look against guidelines section 7.
"""
import argparse
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))  # sibling scripts; -I drops this

# Thresholds set from the HeyAnaya Script 2 clips and renders (known good). blurdetect: higher = softer.
BLUR_WARN, BLUR_FAIL = 8.5, 9.5          # good Veo takes 6.8-7.5, gblur sigma 2 -> 10
MATCH_WARN = 0.55                         # share of clip words found in its script line
LUFS, LUFS_TOL, TP_MAX = -14.0, 0.5, -0.9
DUR_TOL = 0.25                            # seconds
FLASH_FRAMES = 3                          # shots shorter than this are flash frames
SCENE = 0.1                               # scene-change score that counts as a cut; 0.3 missed same-studio speaker cuts


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True).stderr


def num(pattern, text, default=None):
    m = re.findall(pattern, text)
    return float(m[-1]) if m else default


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=width,height,r_frame_rate:format=duration", "-of", "json", path],
                         capture_output=True, text=True)
    if out.returncode:
        sys.exit(f"qc: cannot read {path}: {out.stderr.strip() or 'ffprobe failed'}")
    d = json.loads(out.stdout)
    n, den = d["streams"][0]["r_frame_rate"].split("/")
    return {"w": d["streams"][0]["width"], "h": d["streams"][0]["height"],
            "fps": round(int(n) / int(den), 3), "duration": float(d["format"]["duration"])}


def strip(path, times, out, cols):
    """One image of frames at the given times, `cols` per row."""
    sel = "+".join(f"lt(prev_pts*TB,{t:.3f})*gte(pts*TB,{t:.3f})" for t in times)
    rows = max(1, -(-len(times) // cols))
    run(["ffmpeg", "-v", "error", "-y", "-i", path, "-vf",
         f"select='{sel}',scale=320:-2,tile={cols}x{rows}", "-frames:v", "1", "-fps_mode", "vfr", out])


# ---------- pure judgement (self-tested) ----------

def judge_clip(m):
    notes = []
    if m["blur"] > BLUR_FAIL:
        notes.append(f"FAIL soft image (blur {m['blur']:.1f} > {BLUR_FAIL}) -> regenerate")
    elif m["blur"] > BLUR_WARN:
        notes.append(f"WARN softer than usual (blur {m['blur']:.1f})")
    if m["peak_db"] >= 0:
        notes.append(f"WARN audio clips in source (peak {m['peak_db']:+.1f} dBFS) -> listen for distortion")
    if m.get("match") is not None and m["match"] < MATCH_WARN:
        notes.append(f"WARN paraphrases its script line (match {m['match']:.2f})")
    status = "fail" if any(n.startswith("FAIL") for n in notes) else "warn" if notes else "pass"
    return status, notes


def flash_frames(cuts, fps):
    return [round(a, 2) for a, b in zip(cuts, cuts[1:]) if (b - a) * fps < FLASH_FRAMES]


def judge_render(p, spec, lufs, tp, black, flashes):
    notes = []
    if (p["w"], p["h"]) != (spec["width"], spec["height"]):
        notes.append(f"FAIL size {p['w']}x{p['h']}, expected {spec['width']}x{spec['height']}")
    if abs(p["fps"] - spec["fps"]) > 0.01:
        notes.append(f"FAIL fps {p['fps']}, expected {spec['fps']}")
    lo, hi = spec["duration"]
    if not lo - DUR_TOL <= p["duration"] <= hi + DUR_TOL:
        notes.append(f"FAIL duration {p['duration']:.2f}s, expected {lo}-{hi}s")
    if lufs is None or abs(lufs - LUFS) > LUFS_TOL:
        notes.append(f"FAIL loudness {lufs} LUFS, expected {LUFS}±{LUFS_TOL} -> scripts/master.sh")
    if tp is None or tp > TP_MAX:
        notes.append(f"FAIL true peak {tp} dB, expected <= {TP_MAX} -> scripts/master.sh")
    for a, b in black:
        notes.append(f"FAIL black video {a:.2f}-{b:.2f}s -> missing media or a gap in the timeline")
    for t in flashes:
        notes.append(f"WARN possible flash frame at {t}s -> check the transition strip")
    return not any(n.startswith("FAIL") for n in notes), notes


# ---------- modes ----------

def clips_mode(job, jdir):
    from match_script import load_transcripts, parse_script, plan
    cdir = os.path.join(jdir, job["clips_dir"])
    files = sorted(f for f in os.listdir(cdir) if f.endswith(".mp4"))
    if not files:
        sys.exit(f"qc: no .mp4 files in {cdir} (job.clips_dir)")
    match = {}
    tx = os.path.join(jdir, job.get("transcripts_dir", ""))
    if job.get("script") and os.path.isdir(tx):
        rows = plan(parse_script(os.path.join(jdir, job["script"])), load_transcripts(tx))
        match = {r["clip"]: r["score"] for r in rows}
    os.makedirs(os.path.join(jdir, "qc"), exist_ok=True)
    job["clips"] = {}
    for f in files:
        path, name = os.path.join(cdir, f), f[:-4]
        m = {"blur": num(r"blur mean: ([0-9.]+)", run(["ffmpeg", "-hide_banner", "-i", path, "-vf", "fps=4,blurdetect", "-an", "-f", "null", "-"]), 0),
             "peak_db": num(r"Peak level dB: ([-0-9.]+)", run(["ffmpeg", "-hide_banner", "-i", path, "-af", "astats=measure_overall=Peak_level:measure_perchannel=0", "-vn", "-f", "null", "-"]), -99),
             "match": match.get(name)}
        dur = probe(path)["duration"]
        img = os.path.join("qc", f"clip_{name}.jpg")
        strip(path, [dur * (i + 0.5) / 6 for i in range(6)], os.path.join(jdir, img), 6)
        status, notes = judge_clip(m)
        job["clips"][name] = {"status": status, **{k: v for k, v in m.items() if v is not None}, "notes": notes, "strip": img}
        print(f"{status.upper():4}  {f}  " + ("; ".join(notes) or "ok"))


def render_mode(job, jdir, only):
    os.makedirs(os.path.join(jdir, "qc"), exist_ok=True)
    for d in job["deliverables"]:
        if only and d["id"] != only:
            continue
        path = os.path.join(jdir, d["file"])
        if not os.path.exists(path):
            print(f"SKIP  {d['id']}: {d['file']} not rendered yet")
            continue
        p = probe(path)
        loud = run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128=peak=true", "-f", "null", "-"])
        summary = loud.split("Summary:")[-1]
        lufs, tp = num(r"I:\s+([-0-9.]+) LUFS", summary), num(r"Peak:\s+([-0-9.]+) dBFS", summary)
        black = [(float(a), float(b)) for a, b in re.findall(
            r"black_start:([0-9.]+) black_end:([0-9.]+)",
            run(["ffmpeg", "-hide_banner", "-i", path, "-vf", "blackdetect=d=0.1:pix_th=0.1", "-an", "-f", "null", "-"]))]
        cuts = [float(t) for t in re.findall(r"pts_time:([0-9.]+)", run(
            ["ffmpeg", "-hide_banner", "-i", path, "-vf", f"select='gt(scene,{SCENE})',showinfo", "-an", "-f", "null", "-"]))]
        ok, notes = judge_render(p, d["spec"], lufs, tp, black, flash_frames(cuts, p["fps"]))
        img = os.path.join("qc", f"{d['id']}_transitions.jpg")
        f1 = 1 / p["fps"]
        times = [max(0, c + k * f1) for c in cuts for k in (-4, -1, 0, 1, 4)]
        if times:
            strip(path, times, os.path.join(jdir, img), 5)
        d.update(passes=ok, qc_notes=notes, measured={**p, "lufs": lufs, "true_peak": tp, "cuts": len(cuts)},
                 transition_strip=img if times else None)
        print(f"{'PASS' if ok else 'FAIL'}  {d['id']}  {p['w']}x{p['h']} {p['fps']}fps {p['duration']:.1f}s {lufs} LUFS, {len(cuts)} cuts"
              + ("".join(f"\n      {n}" for n in notes)))


def selftest():
    assert judge_clip({"blur": 7.0, "peak_db": -1, "match": 0.9}) == ("pass", [])
    assert judge_clip({"blur": 10, "peak_db": -1, "match": None})[0] == "fail"
    assert judge_clip({"blur": 7.0, "peak_db": 0.1, "match": 0.4})[0] == "warn"
    assert flash_frames([1.0, 1.05, 3.0], 24) == [1.0]
    spec = {"width": 1080, "height": 1920, "fps": 30, "duration": [65, 67]}
    good = {"w": 1080, "h": 1920, "fps": 30.0, "duration": 65.9}
    assert judge_render(good, spec, -14.1, -0.9, [], [])[0]
    assert not judge_render({**good, "fps": 24.0}, spec, -14.1, -0.9, [], [])[0]
    assert not judge_render(good, spec, -16.0, -0.9, [], [])[0]
    assert judge_render(good, spec, -14.0, -1.0, [], [2.0])[0]  # flash frames only warn
    print("selftest ok")


def main():
    if sys.argv[1:] == ["--selftest"]:
        return selftest()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("mode", choices=["clips", "render"])
    ap.add_argument("job", help="path to the job's job.json")
    ap.add_argument("--only", help="render mode: check one deliverable id")
    a = ap.parse_args()
    if not os.path.isfile(a.job):
        sys.exit(f"qc: {a.job} not found. Start a job: mkdir jobs/<name> && cp templates/job.json templates/progress.md jobs/<name>/ (see /new-video)")
    job, jdir = json.load(open(a.job)), os.path.dirname(os.path.abspath(a.job))
    clips_mode(job, jdir) if a.mode == "clips" else render_mode(job, jdir, a.only)
    with open(a.job, "w") as fh:
        json.dump(job, fh, indent=2)
        fh.write("\n")


if __name__ == "__main__":
    main()
