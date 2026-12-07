---
description: Write a beat-by-beat storyboard for approval before building
---

1. From the ordered clips and word timestamps, list each beat with:
   - its timeline in/out
   - source in/out, trimmed to about 4 frames after the last word
   - the line spoken
2. Group the beats into acts (hook → problem → mechanism → answer). Note the runtime of each act.
3. For each beat, fill in **V1**, **V2**, **SFX**, **CAP** and **CUT** as section 3 of the guidelines describes.
   - Add B-roll or a graphic only where the dialogue describes something showable.
   - Pick at most one stylised transition, at the turning point.
4. List the B-roll needed. Mark each shot as existing, needing a prompt, or covered by a graphic for now. Write generation prompts for the missing shots: silent, no readable text, matched to the existing look.
5. Add a cutdown of about 45 seconds if the full cut runs over 60 seconds.
6. Publish the storyboard as a page (frames from each clip, a timeline bar, one card per beat) or save it as `storyboard.md`.

7. Update each deliverable's duration range in `job.json` from the storyboard runtime.

**Checkpoint:** wait for the user's approval, then set `checkpoints.storyboard_approved` to true, add an entry to `progress.md` and commit.
