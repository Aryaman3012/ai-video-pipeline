---
description: Render all formats, master loudness, make speed variants and QC the files
---

1. Make sure the compositions exist for each format the user asked for (16:9 1920×1080, 9:16 1080×1920, 1:1 1080×1080) and that the stills were checked in each one.
2. Render, master to −14 LUFS / −1 dBTP, and make speed copies. Run this in the background, because each format takes a few minutes:

   ```bash
   SPEED=1.25 scripts/render_all.sh <project> <name-prefix> Reel16x9 Reel9x16 Reel1x1
   ```

   Set `SPEED=` to skip the speed copies.
3. QC each file:

   ```bash
   ffprobe -v error -show_entries format=duration:stream=width,height,r_frame_rate -of compact <file>
   ffmpeg -i <file> -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:"
   ```

4. Pull about 10 frames from the final file at scene midpoints and check them as a contact sheet.
5. Report each file with its format, duration, fps and loudness, and say it hasn't been watched end to end.
