# HeyAnaya Script 2: Remotion build

This project builds the Script 2 podcast ad from the 14 Flow clips, following the storyboard. It produces three compositions:

- `Reel16x9`: 1920×1080 master
- `Reel9x16`: 1080×1920 for Reels and Shorts
- `Reel1x1`: 1080×1080 for feed posts; reuses the 16:9 layouts at 75% scale, with the product scene stacked

All three run 24 fps and about 1:32, including a 3-second end card.

## Render

The bundled headless Chrome crashes on this Mac, so point Remotion at the Puppeteer build:

```bash
export REMOTION_CHROME="$HOME/.cache/puppeteer/chrome-headless-shell/mac_arm-146.0.7680.31/chrome-headless-shell-mac-arm64/chrome-headless-shell"
```

Then:

```bash
npm run studio
npm run render:16x9
npm run render:9x16
npm run render:1x1
```

After rendering, run the loudness master (−14 LUFS, −1 dBTP):

```bash
../../../scripts/master.sh out/raw-16x9.mp4 out/heyanaya-script2-16x9.mp4
```

## What's where

| Path | What |
|---|---|
| `public/clips/01–14.mp4` | Trimmed clips with the black bars cropped off (1080×720). Audio has had high-pass, light denoise and per-clip loudnorm at −16 LUFS. |
| `src/timeline.ts` | Beat order, durations, zoom keyframes, overlay timings and lower thirds |
| `src/data/captions.ts` | Word timings from Whisper, with mishearings fixed (HeyAnaya, chain, enquiries) |
| `src/scenes/*` | Motion graphics: PnL, Bars, Calls/Chats split screens, Network, Product, Funnel, EndCard |
| `src/config.ts` | Swap points for B-roll, the music bed and the end-card CTA |

## Swapping in real footage

None of the Script 3 B-roll has been generated yet, so every B-roll moment is a motion graphic built from the HeyAnaya design tokens. When the shots exist, put them in `public/broll/` and set the matching slot in `src/config.ts`:

| Slot | Beat | Suggested footage |
|---|---|---|
| `calls` | 07 | Split of S3-2 (empty desk) with the new "answered on first ring" shot |
| `chats` | 08 | Split of S3-6 and S3-1 |
| `network` | 10 | S3-3 aerial, then S3-4 bubbles |
| `product` | 12 | Real HeyAnaya screen recording |
| `funnel` | 13 | S3-7 patient welcomed |
| `close` | 14 | S3-8 drone pull-back |

## Not done here

- **Upscaling:** the source is 720p Veo Fast. For a sharper master, run `public/clips` through Topaz before rendering. The 9:16 crop is especially soft without it.
- **Music:** no track is included. Set `MUSIC` in `src/config.ts`; the volume curve already ducks it, drops it at beat 05 and lifts it at beat 12.
- **End-card URL:** the `END_CARD.url` field is empty, so no URL shows on the end card.
