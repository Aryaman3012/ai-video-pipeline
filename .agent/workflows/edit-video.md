---
description: Make a variant or edit of an existing video (unbranded/informational cut, cutdown, re-order, new CTA)
---

1. Read the existing project's `timeline.ts`, captions and scenes, and the script. Write down what the variant must change, in one line per change.
2. Create a **new composition**, for example `src/<variant>/`. Never change the original cut's output.
3. **Removing a brand or product.** Check every surface:
   - spoken lines
   - captions
   - logo pops and dips
   - product scenes
   - lower-third labels
   - end card and CTA

   Drop any line that only set up the removed content. Read the new line sequence end to end and make sure it still argues one point.
4. **Informational format** (optional):
   - a chapter header band (eyebrow, progress dots, a title per act) with the speaker framed below it
   - a takeaway end card (3 concrete checks or tips) in place of a CTA
   - captions that move only while split screens are up
5. **Cutdowns:** keep the hook, the core insight, the turn and the close. Put B-roll over any join where the same speaker appears twice in a row.
6. Add the variant's deliverables to the job's `job.json`, or start a new job. Run step 6 of `/build-video` (stills in every format), then `/export-formats` for these deliverables only.
7. Report what was removed, what was added and the new runtime.
