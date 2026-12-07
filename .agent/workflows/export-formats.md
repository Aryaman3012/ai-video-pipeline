---
description: Render all formats, master loudness, make speed variants and QC the files
---

1. Make sure the compositions exist for each format the user asked for (16:9 1920×1080, 9:16 1080×1920, 1:1 1080×1080) and that the stills were checked in each one.
2. Render, master to −14 LUFS / −1 dBTP, and make speed copies. Run this in the background, because each format takes a few minutes:

   ```bash
   SPEED=1.25 scripts/render_all.sh <project> <name-prefix> Reel16x9 Reel9x16 Reel1x1
   ```

   Set `SPEED=` to skip the speed copies.
3. Point each deliverable's `file` in `job.json` at its output. Then run the render checks:

   ```bash
   python3 -I scripts/qc.py render jobs/<name>/job.json
   ```

4. Fix every FAIL and re-run. Review each `qc/<id>_transitions.jpg` against the six points in section 7 of the guidelines.
5. Report each file with its format, duration, fps, loudness and QC result, and say it hasn't been watched end to end. Then add an entry to `progress.md` and commit.
