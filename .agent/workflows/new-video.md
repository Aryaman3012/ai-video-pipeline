---
description: Make a new video end to end from a script and generated clips
---

Follow `.agent/rules/video-guidelines.md` at every step. Stop and ask the user at each **checkpoint**.

1. **Intake.** Ask the user for:
   - the script (Doc link or file)
   - the clips folder
   - the brand system (DESIGN.md or tokens, plus logo files)
   - the formats wanted (16:9 / 9:16 / 1:1)
   - any speed variants (for example 1.25×)
   - the CTA or end-card text
   - the delivery destination

   Save the script as `script.txt`, one `Speaker: line` per row.
2. Run `/order-clips`. **Checkpoint:** show the order table, SPLIT and LOW-MATCH flags and wording deviations.
3. Run `/storyboard`. **Checkpoint:** get the storyboard approved.
4. Run `/build-video`.
5. Run `/export-formats`.
6. Run `/deliver-drive` if the user wants the files in Drive.
7. Summarise what was made, where it is, what was checked and what wasn't, and the open items (missing B-roll, URL, music, upscaling).
