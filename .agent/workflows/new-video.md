---
description: Make a new video end to end from a script and generated clips
---

Follow `.agent/rules/video-guidelines.md` at every step, including the section 0 session routine. Stop and ask the user at each **checkpoint**, and record each approval in `job.json`.

If `jobs/<name>/` already exists, don't start over: read `progress.md` and continue.

1. **Intake.** Ask the user for:
   - the script (Doc link or file)
   - the clips folder
   - the brand system (DESIGN.md or tokens, plus logo files)
   - the formats wanted (16:9 / 9:16 / 1:1)
   - any speed variants (for example 1.25×)
   - the CTA or end-card text
   - the delivery destination

   Then:
   1. Run `scripts/doctor.sh`.
   2. Create `jobs/<name>/` by copying `templates/job.json` and `templates/progress.md` into it.
   3. Save the script as `jobs/<name>/script.txt`, one `Speaker: line` per row.
   4. Fill in the `job.json` paths (relative to the job folder) and the `brief`. Put any intake question the user didn't answer in `brief.open_items` and ask again at the next checkpoint.
   5. Replace the placeholder deliverable with one deliverable per format × speed. Set size and fps; leave `duration` at `[0, 0]` until the storyboard is approved.
   6. Add an entry to `progress.md` and commit.
2. Run `/order-clips`. **Checkpoint:** show the order table, SPLIT and LOW-MATCH flags and wording deviations.
3. Run `/storyboard`. **Checkpoint:** get the storyboard approved.
4. Run `/build-video`.
5. Run `/export-formats`.
6. Run `/deliver-drive` if the user wants the files in Drive.
7. Make sure every deliverable has `passes` set to true, then add an entry to `progress.md` and commit.
8. Summarise what was made, where it is, what was checked and what wasn't, and the open items (missing B-roll, URL, music, upscaling).
