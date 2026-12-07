---
description: Prep clips, generate captions and compose the video in Remotion
---

Only start once `checkpoints.storyboard_approved` is true in `job.json`.

1. **Project.** Copy `examples/heyanaya-script2/remotion` to a new folder. Keep:
   - `components/` (SpeakerShot, Captions, Chrome, bits)
   - `scripts/master.sh`
   - the overall structure

   Replace `src/timeline.ts`, the scenes, `theme.ts` (brand tokens) and the logos. Run `npm install`.
2. **Prep clips.** Complete `jobs/<name>/edl.csv` with every beat (it already holds the split rows from `/order-clips`): `id,source,in,out` (source in/out points from the storyboard). Then run:

   ```bash
   scripts/prep_clips.sh edl.csv <project>/public/clips
   ```

   This crops the bars, trims the clip and cleans and levels the audio.
3. **Captions.**
   1. Transcribe the trimmed clips: `scripts/transcribe.sh <project>/public/clips <tx_dir>`.
   2. Write `captions.config.json` with the brand-name fixes and the highlight words.
   3. Generate the captions: `python3 -I scripts/captions.py <tx_dir> <project>/src/data/captions.ts captions.config.json`.
   4. Read the output and fix anything still misheard.
4. **Timeline.** Put the beats in `timeline.ts`: id, speaker, duration, zoom keyframes, overlays (`from`/`to` relative to the beat) and lower thirds. Set the speaker framing points (face x/y, 9:16 crop x) from one still of each speaker.
5. **Scenes.** Build each graphic as its own component in `src/scenes/`, timed to the word timestamps.
   - Responsive through `useLayout()` (`vertical`, `square`, `u`).
   - Brand tokens only. No invented numbers.
   - Keep each scene swappable through the `BROLL` config.
6. **Check.**
   1. Run `npx tsc -p .`.
   2. Render stills at one frame per scene for every composition (`npx remotion still <Comp> out/x.jpg --frame=N`) and make a contact sheet.
   3. Fix what you find: overflow, fonts, captions covering faces or phones.
   4. Do one more round of stills, then stop.
