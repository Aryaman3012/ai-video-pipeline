---
description: Write a beat-by-beat storyboard for approval before building
---

Timecodes are at 1× build speed. Divide by the speed factor for the delivered length.

1. From the ordered clips and word timestamps, list each beat with:
   - its timeline in/out
   - source in/out, trimmed to about 4 frames after the last word
   - the line spoken
2. Group the beats into acts (hook → problem → mechanism → answer). Note the runtime of each act.
3. For each beat, fill in **V1**, **V2**, **SFX**, **CAP** and **CUT** as section 3 of the guidelines describes.
   - Add B-roll or a graphic only where the dialogue describes something showable.
   - Pick at most one stylised transition, at the turning point.
4. List the B-roll needed. Mark each shot as existing, needing a prompt, or covered by a graphic for now. Write generation prompts for the missing shots: silent, no readable text, matched to the existing look.
5. Include the end card as the last beat, with its length and the `brief.end_card` text. If the text is missing, raise it as an open item.
6. Propose a cutdown of about 45 seconds (delivered length) if the delivered cut runs over 60 seconds. It only becomes a deliverable if the user asks for it.
7. Publish the storyboard as a page (frames from each clip, a timeline bar, one card per beat) or save it as `storyboard.md`.

8. After approval, set each deliverable's `spec.duration` to the delivered runtime ±2 s. This is the one allowed spec edit.

**Checkpoint:** wait for the user's approval, then log it, set `checkpoints.storyboard_approved` to true, add an entry to `progress.md` and commit.
