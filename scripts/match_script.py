#!/usr/bin/env python3
"""Order generated clips by the script line each one speaks.

usage:
  scripts/match_script.py script.txt transcripts/            # print the plan
  scripts/match_script.py script.txt transcripts/ --apply clips/   # rename clips NN_Speaker_slug_originalid.mp4
  scripts/match_script.py --selftest

script.txt: one line per dialogue turn, "Speaker: text" (blank lines ignored).
transcripts/: Whisper JSON per clip (scripts/transcribe.sh), named like the clip.

A clip that speaks two separate lines is flagged SPLIT so it can be cut; two clips
that each speak part of one line are ordered by where they fall inside it.
"""
import difflib
import json
import os
import re
import sys

THRESHOLD = 0.55  # share of the clip's words that must appear in the line


def norm(s):
    return re.sub(r"[^a-z0-9 ]", "", s.lower().replace("&", " and ")).split()


def parse_script(path):
    lines = []
    for raw in open(path, encoding="utf-8"):
        raw = raw.strip().strip("“”\"")
        if ":" not in raw:
            continue
        who, text = raw.split(":", 1)
        who = re.sub(r"\(.*?\)|\*", "", who).strip()
        if text.strip():
            lines.append((who, text.strip().strip("“”\"")))
    return lines


def coverage(clip_words, line_words):
    """Share of clip words matched in order inside the line, where the match starts in the line,
    and which clip word positions matched."""
    sm = difflib.SequenceMatcher(None, clip_words, line_words, autojunk=False)
    blocks = [b for b in sm.get_matching_blocks() if b.size >= 2]  # single-word hits are noise
    hit = {b.a + k for b in blocks for k in range(b.size)}
    start = blocks[0].b / max(1, len(line_words)) if blocks else 1.0
    return len(hit) / max(1, len(clip_words)), start, hit


def plan(lines, transcripts):
    rows = []
    for clip, text in transcripts.items():
        cw = norm(text)
        scored = sorted(((coverage(cw, norm(t)), i) for i, (_, t) in enumerate(lines)),
                        key=lambda x: x[0][0], reverse=True)
        (best, pos, used), idx = scored[0]
        # a second line that accounts for clip words the best line did NOT match -> clip spans two lines
        second = [i for (_, _, h), i in scored[1:] if len(h - used) >= 3 and len(h - used) / max(1, len(cw)) >= 0.2][:1]
        if second and second[0] < idx:  # a split clip is placed at the earlier of its two lines
            idx, second, pos = second[0], [idx], 0.0
        rows.append({"clip": clip, "line": idx, "pos": pos, "score": round(best, 2),
                     "split": second, "ok": best >= THRESHOLD})
    rows.sort(key=lambda r: (r["line"], r["pos"]))
    return rows


def slug(text, n=4):
    return "-".join(w.capitalize() for w in norm(text)[:n])


def load_transcripts(folder):
    out = {}
    for f in sorted(os.listdir(folder)):
        if f.endswith(".json"):
            out[f[:-5]] = json.load(open(os.path.join(folder, f)))["text"]
    return out


def selftest():
    lines = [("Host", "Have you ever looked at your clinic P&Ls?"),
             ("Owner", "What do you mean?"),
             ("Host", "Think about it. A patient calls one clinic and gets an answer straight away. "
                      "Someone messages on WhatsApp and gets a quick response."),
             ("Owner", "But how do I figure out where we're losing those opportunities?")]
    tx = {"b": "someone messages on whatsapp and gets a quick response",
          "a": "have you ever looked at your clinic p and ls",
          "c": "think about it a patient calls one clinic",
          "d": "what do you mean but how do i figure out where we're losing those opportunities"}
    rows = plan(lines, tx)
    assert [r["clip"] for r in rows] == ["a", "d", "c", "b"], rows
    assert rows[1]["split"] == [3], rows[1]  # d speaks lines 1 and 3
    assert all(r["ok"] for r in rows)
    print("selftest ok")


def main(argv):
    if argv[1:] == ["--selftest"]:
        return selftest()
    if len(argv) < 3 or not os.path.exists(argv[1]) or not os.path.isdir(argv[2]):
        sys.exit("usage: scripts/match_script.py <script.txt> <transcripts_dir> [--apply <clips_dir>]  |  --selftest")
    lines = parse_script(argv[1])
    rows = plan(lines, load_transcripts(argv[2]))
    apply_dir = argv[argv.index("--apply") + 1] if "--apply" in argv else None
    for n, r in enumerate(rows, 1):
        who, text = lines[r["line"]]
        flag = "" if r["ok"] else "  LOW-MATCH (check by ear)"
        if r["split"]:
            flag += f"  SPLIT: also speaks line {r['split'][0] + 1} -> cut it with prep_clips EDL"
        new = f"{n:02d}_{who.split()[0]}_{slug(text)}_{r['clip'][-8:]}.mp4"
        print(f"{n:02d}  line {r['line'] + 1:>2}  {r['score']:.2f}  {r['clip']}.mp4 -> {new}{flag}")
        if apply_dir:
            os.rename(os.path.join(apply_dir, r["clip"] + ".mp4"), os.path.join(apply_dir, new))
    used = {r["line"] for r in rows} | {s for r in rows for s in r["split"]}
    for i, (who, text) in enumerate(lines):
        if i not in used:
            print(f"MISSING line {i + 1} ({who}): {text[:60]}")


if __name__ == "__main__":
    main(sys.argv)
