---
trigger: always_on
---

# Video production guidelines

Apply these on every task that makes a new video, edits an existing one, or makes a variant of one. The workflows in `.agent/workflows/` run the steps; this file sets the standard each step must meet.

## 0. Job state and session routine

Every job lives in `jobs/<name>/`, created from `templates/` (copy both files when the job starts).

- `job.json` holds the paths, the **checkpoints** (`order_approved`, `storyboard_approved`, `human_watched`), the clip QC results and the **deliverables**, each with its spec and `passes`.
- `progress.md` is the session log, newest entry first.

**At the start of every session:** run `scripts/doctor.sh` and fix every FAIL. Then read `progress.md`, `job.json` and `git log --oneline -10`, and continue from the first unfinished item.

**Hard rules:**
- Paths in `job.json` are relative to the job folder. Commands in the workflows run from the repo root.
- A deliverable's `spec` is set at intake. `spec.duration` is filled in once, from the approved storyboard. After that, change the spec only if the user changes the brief.
- Only `scripts/qc.py` sets `passes`. Never set it by hand.
- Set a checkpoint to `true` only after the user says yes in chat, and log the approval (date, what was approved) in `progress.md`. Don't start the next stage while its checkpoint is `false`.
- `human_watched` is set by the user, never by the agent.

**At the end of every session:** add an entry to `progress.md` (done, next, blockers) and commit `jobs/<name>/` with a message saying what changed.

## 1. Inputs and source of truth

- The **script** (Google Doc or `.md`) is the source of truth for order and wording. Read it before touching footage. If a doc holds several scripts, confirm which one the clips belong to by transcribing the clips. Don't go by file names.
- Ask for the **brand system** before designing anything: a `DESIGN.md`, tokens file, logo files. Use its colours, fonts and colour meanings (for example green = money/success, red = missed/alert). If none exists, ask; don't invent one.
- Never edit or delete source footage. Rename only when the user asks for ordering. A split is two EDL rows on the same untouched source file, so nothing needs backing up. Only if you physically cut files, keep the original in `_original_unsplit/` outside the clips folder.

## 2. Ordering clips to the script

- Transcribe every clip with word timestamps (`scripts/transcribe.sh`), then match with `scripts/match_script.py`. Never order clips by file name or creation time.
- **SPLIT** means one clip speaks two separate lines. Cut it in two at the silence between the lines (find it in the word timestamps) and place each part at its own line.
- Two clips that each speak part of one line are both kept, in the order they fall inside the line.
- **LOW-MATCH** means the take paraphrases or shortens the line. Keep it, and report the wording difference to the user.
- **MISSING** lines get reported. Never fill them with something else.
- Report every deviation from the script wording (paraphrase, dropped word) so the user can decide on a regeneration. LOW-MATCH only catches big ones, so compare the transcript with the line for every clip scoring under 0.95.
- You can't listen. List every by-ear check (clipped takes, voice drift, split cut points) for the user instead of marking it done.

## 3. Storyboard before building

Write the storyboard and get the user's OK before composing anything. Each beat lists:

- timecode in and out, with source in/out points (trim to about 4 frames after the last word)
- the line spoken and why the beat exists
- **V1**, the main shot: framing and zoom
- **V2**, the overlay: B-roll or graphic, with times relative to the beat
- **SFX**, **CAP** (caption highlights) and **CUT** (transition in and out)

Group the beats into acts (hook → problem → mechanism → answer). Only add B-roll or a graphic where the dialogue describes something you can show. Keep faces on screen for emotional or agreement beats.

## 4. Editing standards

- **Transitions:** hard cuts between speakers by default. L/J-cuts into B-roll, cutting 4–6 frames after a key word, never mid-word. Use punch-ins (100% → 112–120%) to vary locked-off AI shots and to hide jump cuts when the same speaker appears twice in a row. Allow at most **one** stylised transition per video, at its turning point. A short dip to brand colour is allowed on the brand reveal only.
- **Pacing:** never hold one framing for more than about 4 seconds. Trim dead air at every clip tail.
- **Graphics:**
  - Take every colour and font from the brand tokens.
  - **No invented statistics.** Use bars, tallies and labels with no numbers unless the user supplied the figure.
  - No fake third-party logos. A generic "green messaging app" is fine.
  - Real product UI recordings beat generated UI.
- **B-roll slots** must be swappable: a graphic stands in until real footage exists, and one config line replaces it.
- **AI footage:**
  - Detect and crop letterbox or pillarbox bars (`cropdetect`). The reframe should also remove the generator's corner watermark.
  - Tell the user to tick the platform's AI-content label.
  - Veo-style voices drift between clips: listen to each speaker's clips back to back and flag drift.
- **Captions:**
  - Word-level, 2–4 words on screen at a time, in the brand sans on a dark box (about 0.9 opacity) so they read on light and dark scenes.
  - Highlight money and positive words green and loss words red.
  - Fix every brand name and mishearing in the captions config.
  - 9:16: keep captions out of the bottom 20% and the right-hand button column. Move them whenever they cover a face, a phone or a key graphic, and only for as long as that thing is on screen.
- **Audio:**
  - Prep each clip: high-pass at 80 Hz, light denoise, loudnorm to −16 LUFS.
  - Master to **−14 LUFS integrated / −1 dBTP**, two-pass (`scripts/master.sh`).
  - Room tone or a music bed is optional. If music is used, duck it under speech.

## 5. Formats

| Format | Size | Notes |
|---|---|---|
| 16:9 master | 1920×1080 | Crop sits high so the bottom watermark falls out of frame |
| 9:16 | 1080×1920 | Crop centred on the speaker's body and mic; split screens go top/bottom |
| 1:1 | 1080×1080 | Reuse the 16:9 layouts at about 75% scale; stack anything wider than the frame |

Every layout must be checked in **every** format with rendered stills before a full render. A scene that fits 16:9 often overflows 1:1 or hides behind the 9:16 captions.

## 6. Variants and edits of an existing video

- Build a variant as a **new composition**. Never overwrite the original cut.
- **Removing a brand or product** (for example an informational version) means removing it everywhere: spoken lines, captions, logo pops, product scenes, lower-third labels and the end card. Also drop any line that only existed to set up the removed part, then re-read the new line sequence aloud to check it still flows.
- An unbranded version replaces the CTA with a useful takeaway (for example "check these 3 numbers this week").
- **Speed variants** use `scripts/speed.sh`: `atempo` keeps the pitch, and the fps is scaled (24 → 30 for 1.25×) so no frames are dropped.

## 7. Quality control (before saying "done")

**Source clips:** run `scripts/qc.py clips jobs/<name>/job.json` after ordering.
- FAIL means a soft take: recommend regenerating it and give the prompt.
- WARN means clipped audio or a paraphrased line: report it.
- Look at each clip strip in `qc/` for AI artifacts (hands, mic, mouth).

**During the build:** render stills of every scene in every format and look at them as a contact sheet. Look for overflow, wrong fonts (a serif fallback means a missing `fontFamily`) and captions over faces.

**Renders:** run `scripts/qc.py render jobs/<name>/job.json`. It checks size, fps, duration, loudness, black video and flash frames, and writes `passes`. Fix every FAIL. Each flash-frame WARN means checking the transition strip.

**Review the transition strip** (`qc/<id>_transitions.jpg`) against these six points:
1. Each transition reads cleanly, with no jump or mismatched motion across the cut.
2. The B-roll matches the line being spoken.
3. Captions don't cover faces, phones or key graphics.
4. There are no AI artifacts.
5. Fonts and colours are on-brand.
6. There is at most one stylised transition.

A deliverable is done when `passes` is true and all six points are fine. Tell the user what you checked and what you didn't. You can't watch a whole video, so ask them to watch it and set `human_watched`.

## 8. Delivery

- Upload large files to Google Drive with `scripts/upload_drive.sh` (rclone). The Drive connector can only create the folder; it can't upload large files.
- **Never create share links** or change sharing without the user asking. Uploaded files stay private.
- Verify that the uploaded sizes match the local files, then give the user the folder's name and URL.

## 9. Known environment issues

- If Remotion's bundled headless Chrome crashes ("Target closed", or a hang at "Getting composition"), set `REMOTION_CHROME` to another chrome-headless-shell (`npx @puppeteer/browsers install chrome-headless-shell@stable`).
- Whisper sets the first word of a clip to start at 0 s. Correct it from the waveform or the next word's timing when a caption shows too early.
- Whisper transcripts are machine-made: expect brand names and similar-sounding words to be wrong.
- 720p AI source looks soft in 9:16. Recommend upscaling (for example Topaz) before the final render.
