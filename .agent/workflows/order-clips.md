---
description: Transcribe clips and order them by the script lines they speak
---

1. Transcribe the clips:

   ```bash
   scripts/transcribe.sh <clips_dir> <clips_dir>/../transcripts
   ```

2. Get the order plan without renaming anything:

   ```bash
   python3 -I scripts/match_script.py script.txt <transcripts_dir>
   ```

3. Read each flag:
   - **SPLIT:** find the gap between the two lines in that clip's word timestamps. Add two rows to `edl.csv` (`id,source,in,out`), one per part. Keep the original in `_original_unsplit/`.
   - **LOW-MATCH:** compare the transcript with the script line, and list the paraphrased or missing words.
   - **MISSING:** report the line. Don't substitute anything.
4. Show the user the table. Rename only if they want the folder ordered:

   ```bash
   python3 -I scripts/match_script.py script.txt <transcripts_dir> --apply <clips_dir>
   ```

5. Check nothing was lost: the clip count before and after must match, plus any split parts.
6. Run `scripts/qc.py clips jobs/<name>/job.json` and look at the clip strips in `jobs/<name>/qc/`. Report soft takes (FAIL), clipped audio and paraphrases.
7. After the user approves the order, set `checkpoints.order_approved` to true. Add an entry to `progress.md` and commit.
