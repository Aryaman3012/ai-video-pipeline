# Reel harness

This repo is a playbook for making a **new video**, or **editing an existing one**, from AI-generated clips (Veo/Flow) and a script, the same way every time. It holds:

- **Guidelines:** `.agent/rules/video-guidelines.md`, the standards for ordering, storyboarding, editing, captions, audio, formats, variants, QC and delivery.
- **Workflows:** `.agent/workflows/`, step-by-step procedures you run as slash commands in Antigravity.
- **Scripts:** `scripts/`, deterministic tools the workflows call.
- **Reference project:** `examples/heyanaya-script2/`, the Remotion project, script, EDL and captions config from the first video. Copy it as a starting point.
- **Job state:** `templates/job.json` and `progress.md`, copied into `jobs/<name>/` for each video. They record checkpoints, deliverables and QC results so any session can pick the job up.
- **Claude Code skill:** `.claude/skills/video-production/SKILL.md`, which loads the same playbook in Claude Code.
- **History:** `docs/PROCESS.md`, what was done on that first video and which rule each step became.

## Workflows

| Command | Use it to |
|---|---|
| `/new-video` | Go end to end: intake → order → storyboard → build → export → deliver, with checkpoints |
| `/order-clips` | Transcribe clips and order them by script line; flags splits, paraphrases and missing lines |
| `/storyboard` | Write the beat-by-beat plan and B-roll list, then wait for approval |
| `/build-video` | Prep clips, generate captions and compose in Remotion; check stills |
| `/export-formats` | Render 16:9/9:16/1:1, master to −14 LUFS, make speed variants, QC |
| `/edit-video` | Make a variant of an existing video (unbranded/informational, cutdown, new CTA) |
| `/deliver-drive` | Upload to a private Drive folder |

## Scripts

| Script | Does |
|---|---|
| `doctor.sh` | Environment check; run it first. Prints a fix line per problem |
| `qc.py clips\|render <job.json>` | Clip QC (sharpness, clipping, script match, strips) or render QC (spec, loudness, black video, flash frames, transition strips). It sets `passes`. `--selftest` included |
| `transcribe.sh <clips> <out>` | Whisper transcripts with word timestamps |
| `match_script.py script.txt <tx> [--apply <clips>]` | Order plan with SPLIT, LOW-MATCH and MISSING flags. `--selftest` included |
| `prep_clips.sh edl.csv <out>` | Trim, auto-crop bars, clean and level audio |
| `captions.py <tx> captions.ts [config.json]` | Remotion caption data with fixes and highlights. `--selftest` included |
| `render_all.sh <project> <prefix> <Comp>...` | Render, master and make speed copies |
| `master.sh in out` | Two-pass loudness to −14 LUFS / −1 dBTP |
| `speed.sh in out [1.25]` | Speed up with pitch kept and no dropped frames |
| `upload_drive.sh <folder_id> files...` | Upload to Drive with rclone, with no share links |

## Prerequisites (macOS)

```bash
brew install ffmpeg rclone node
```

```bash
pipx install openai-whisper
```

```bash
npx @puppeteer/browsers install chrome-headless-shell@stable
```

Then set `REMOTION_CHROME` to the path that last command prints, because Remotion's bundled shell can crash. Run `rclone config` once to add a Google Drive remote named `gdrive`.

## Using it in Antigravity

The Antigravity agent can set itself up. Open this folder in Antigravity and paste the handover message from the top of `ANTIGRAVITY.md`. It installs the tools, sets up the render browser, checks the environment, learns the playbook, and asks you only for approvals, sign-ins and settings screens. The manual steps below are for reference:

1. **Open the repo as the workspace.** In Antigravity, choose **File → Open Folder** and pick `reel-harness`, or clone it first. The agent picks up the `.agent/` folder from the workspace root.
2. **Check that the rule is loaded.** Open the agent panel's **Customizations** (the `…` menu → Customizations) → **Rules**. `video-guidelines` should be listed with activation **Always On**. If it shows a different mode, set it to Always On there.
3. **Check that the workflows are loaded.** In the same Customizations view, open **Workflows**: all seven should be listed. Typing `/` in the agent chat lists them too.
4. **Allow terminal commands.** The workflows run `ffmpeg`, `whisper`, `npx remotion` and `rclone`. In **Settings → Agent**, set the terminal execution policy so the agent can run them: "Auto", or "Request review" if you want to approve each one. Rendering also needs the Remotion browser, so add `REMOTION_CHROME` to your shell profile.
5. **Connect Google Drive** if you want Drive delivery. Add the Google Drive MCP server in the agent's MCP settings; it's only used to create the folder. Uploads go through rclone.
6. **Start a job.** In the agent chat, type:
   - `/new-video`, then give it the script link, the clips folder, the brand files, the formats and the delivery folder; or
   - `/edit-video`, then point it at an existing project and describe the variant, for example "unbranded informational 9:16, 1.25×".
7. **Answer the checkpoints.** The agent stops after ordering and after the storyboard for your OK, and reports what it checked at the end. Watch the finished files before publishing: the agent can only check stills and measurements.

## Self-checks

`scripts/doctor.sh` runs all three (`match_script.py`, `captions.py`, `qc.py`, each with `--selftest`).
