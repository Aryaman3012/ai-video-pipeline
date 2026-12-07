---
description: Transcribe clips and order them by the script lines they speak
---

1. Transcribe the clips. The default model is `small.en`; add `base.en` as a third argument for a faster, rougher pass:

   ```bash
   scripts/transcribe.sh jobs/<name>/clips jobs/<name>/transcripts
   ```

2. Get the order plan without renaming anything:

   ```bash
   python3 -I scripts/match_script.py jobs/<name>/script.txt jobs/<name>/transcripts
   ```

3. Read each flag:
   - **SPLIT:** the clip speaks the line shown and the "also speaks" line.
     - Find the cut point. Use the word timestamps (Whisper often invents words in the gap), and confirm with `ffmpeg -i <clip> -af silencedetect=n=-40dB:d=0.3 -f null -`.
     - Start `jobs/<name>/edl.csv` (`id,source,in,out`, with source paths relative to the repo root). Add one row per part, with ids set to their final beat numbers.
     - The rest of the EDL is written in `/build-video`. List the cut point as a by-ear check for the user.
   - **LOW-MATCH** (and any score under 0.95): compare the transcript with the script line, and list the paraphrased or missing words.
   - **MISSING:** report the line. Don't substitute anything.
4. Show the user the table. Rename only if they want the folder ordered:

   ```bash
   python3 -I scripts/match_script.py jobs/<name>/script.txt jobs/<name>/transcripts --apply jobs/<name>/clips
   ```

5. If you renamed with `--apply`, check nothing was lost: the clip count before and after must match.
6. Run `scripts/qc.py clips jobs/<name>/job.json` and look at the clip strips in `jobs/<name>/qc/`. Report soft takes (FAIL), clipped audio and paraphrases.
7. After the user approves the order, set `checkpoints.order_approved` to true and log the approval. Add an entry to `progress.md` and commit.
