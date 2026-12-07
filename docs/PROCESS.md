# How the HeyAnaya Script 2 video was made (Oct–Nov 2026)

This log records the session the harness was built from. Each step names the guideline or workflow it became.

| # | Step | What happened | Became |
|---|---|---|---|
| 1 | Find the script | The Google Doc held 3 scripts. Transcribing the 14 Flow clips showed they were Script 2, not the Script 3 file supplied. | Guidelines §1 |
| 2 | Order clips | Whisper transcripts were matched to script lines and the files renamed `NN_Speaker_slug_id.mp4`. One clip spoke two lines, so it was cut at the silence into parts 06 and 11, with the original kept. One line had come out as two takes. Paraphrases were reported. | `/order-clips`, `match_script.py` |
| 3 | Storyboard | A page with a frame per clip, a V1/V2 timeline and a card per beat (V1, V2, SFX, CAP, CUT). Also: transitions, a 47 s cutdown, a quality checklist, and a B-roll map pointing at existing Script 3 prompts plus one new prompt. | `/storyboard` |
| 4 | Clip prep | Trimmed to the in/out points. Cropped the 100 px pillarbox, which also removed the Veo mark. Audio: high-pass, denoise, loudnorm −16 LUFS. | `prep_clips.sh` |
| 5 | Captions | Word timestamps were chunked to 2–4 words. Mishearings fixed (Heianaya → HeyAnaya, train → chain). Highlight words set. | `captions.py` |
| 6 | Compose | Remotion with brand tokens from DESIGN.md. Speaker reframing and zooms, lower thirds, logo bug, brand dip, grain. B-roll was missing, so swappable motion graphics stood in: P&L cards, bars, call and WhatsApp split screens, city map with a tally, product inbox, funnel, end card. | `/build-video` |
| 7 | QC fixes | Stills found a serif fallback in one panel, captions over phones in 9:16 split screens, and phones too low. All fixed. | Guidelines §7 |
| 8 | Render + master | 16:9 and 9:16, two-pass loudness to −14 LUFS / −1 dBTP. The bundled Chrome crashed, so another headless shell was used. | `/export-formats`, `master.sh` |
| 9 | 1.25× variants | `atempo` plus 24 → 30 fps so no frames were dropped. | `speed.sh` |
| 10 | 1:1 adapt | Square composition with the 16:9 layouts at 75% and the product scene stacked. | Guidelines §5 |
| 11 | Delivery | Folder made with the Drive connector, files uploaded with rclone, no share links. | `/deliver-drive` |
| 12 | Informational cut | Removed the HeyAnaya line, the setup question before it, the product scene, the logo and the brand labels. Added a chapter header and a takeaway end card. Captions move only during split screens. | `/edit-video` |

## Harness trial run (Dec 2026)

A fresh agent with no context ran `/new-video` on the Script 2 clips in a throwaway clone. Order was approved (simulated) and it stopped at the storyboard checkpoint. Job state, checkpoints, `qc.py clips` and the session routine all worked. The 20 friction points it reported led to these fixes:
- spec duration is set once, from the storyboard
- a `brief` block in `job.json`
- paths are relative to the job folder
- clear split/EDL rules
- a manual check of wording for clips scoring under 0.95
- by-ear checks get listed for the user
- the end card is part of the storyboard
- transcripts and QC images are committed so jobs resume on another machine
