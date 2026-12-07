# Handover: running the reel harness in Antigravity

This repo is a playbook for making new videos, and editing existing ones, from AI-generated clips and a script. It contains:

- **Standards:** `.agent/rules/video-guidelines.md`, always on
- **Procedures:** `.agent/workflows/`, run as slash commands
- **Tools:** `scripts/`
- **Job state:** `jobs/<name>/`

Part A is for the person setting it up. Part B is the first message to paste into Antigravity's agent chat. Part C is the agent's onboarding checklist.

---

## Part A — Setup (person, about 15 minutes, once per machine)

1. **Install the tools** in Terminal:

   ```bash
   brew install ffmpeg rclone node pipx
   ```

   ```bash
   pipx install openai-whisper
   ```

   ```bash
   npx @puppeteer/browsers install chrome-headless-shell@stable
   ```

2. **Point Remotion at that browser.** Copy the path the last command printed, then add it to `~/.zshrc`:

   ```bash
   echo 'export REMOTION_CHROME="<path printed above>"' >> ~/.zshrc
   ```

   Remotion's bundled browser crashes on some Macs; this avoids it.
3. **Optional: Google Drive delivery.** Run `rclone config` and add a Google Drive remote named `gdrive`, signing in with your work Google account.
4. **Get the repo.** Clone it, or copy the `reel-harness` folder onto this machine.
5. **Open it in Antigravity.** Choose File → Open Folder and select the `reel-harness` folder, the one that contains `.agent/`. Restart Antigravity if it was open when you edited `~/.zshrc`.
6. **Check the rule.** In the agent panel, open `…` → Customizations → Rules. `video-guidelines` must be listed with activation **Always On**. Change it there if it isn't.
7. **Check the workflows.** In Customizations → Workflows, these seven must be listed: `new-video`, `order-clips`, `storyboard`, `build-video`, `export-formats`, `edit-video`, `deliver-drive`.
8. **Allow terminal commands.** In Settings → Agent, set the terminal command policy to **Auto**, or to **Request review** to approve each command. The workflows run `ffmpeg`, `whisper`, `npx remotion`, `python3` and `rclone`.
9. **Optional: Drive connector.** In the agent's MCP settings, add the Google Drive MCP server. It's only used to create delivery folders; uploads go through rclone.
10. **Paste Part B** into a new agent chat.

---

## Part B — First message to paste into the Antigravity agent

```text
You're taking over a video-production harness in this workspace. Before doing any video work:
1. Read ANTIGRAVITY.md (Part C is your onboarding checklist), AGENTS.md and .agent/rules/video-guidelines.md.
2. Complete every item in Part C and report the result of each one: pass, fail, and what you'd need from me.
3. Don't start a video job until I give you one with /new-video or /edit-video.
```

---

## Part C — Agent onboarding checklist

Work through these in order and report each one.

1. **Read the standards.** Read `.agent/rules/video-guidelines.md` in full. Pay most attention to:
   - section 0: job state and the session routine
   - section 2: ordering clips
   - section 7: quality control and the six review points
   - section 8: delivery, which never creates share links
2. **Check the rule and workflows are active.** Confirm `video-guidelines` is applied to this conversation and that typing `/` lists the seven workflows. If either is missing, tell the user which setup step in Part A to repeat.
3. **Check the environment.** Run `scripts/doctor.sh` from the repo root.
   - Every FAIL blocks work: give the user its fix line.
   - A WARN about `REMOTION_CHROME` or `rclone` blocks only rendering or Drive delivery.
4. **Run the self-checks.** `doctor.sh` already runs `match_script.py`, `captions.py` and `qc.py` with `--selftest`. Confirm all three printed no FAIL.
5. **Learn the tools.** Run each script in `scripts/` without arguments and read its usage line. Don't read the source unless a script fails.
6. **Learn the job files.** Read `templates/job.json` and `templates/progress.md`. Every job is a copy of these in `jobs/<name>/`. Paths in `job.json` are relative to the job folder; commands run from the repo root.
7. **Learn the reference project.** Skim `examples/heyanaya-script2/remotion/src/timeline.ts`, `Reel.tsx` and one scene (`scenes/Split.tsx`). New videos copy this project and replace the timeline, scenes, theme and logos. Don't re-render the example.
8. **Report back.** Summarise in one short list:
   - environment status
   - anything blocked
   - how you'll run a job: which workflow, and where you'll stop for approval

---

## How jobs run (for the person)

| You type | The agent does | It stops for you when |
|---|---|---|
| `/new-video` + script link, clips folder, brand files, formats, speeds, end-card text, delivery folder | Intake → orders clips → clip QC → storyboard → build → render all formats → render QC → optional Drive upload | It has the clip order and QC flags, then again with the storyboard. You answer yes, or give changes |
| `/edit-video` + an existing job or project, and the change (for example "unbranded informational 9:16 at 1.25×") | Builds the variant as a new composition, then renders and runs QC | It shows the plan of changes before building |
| "Continue job `<name>`" | Reads `jobs/<name>/progress.md` and `job.json`, then resumes at the first unfinished step | Same checkpoints as above |

**Your part in every job:**
- Answer the two checkpoints.
- Do the by-ear checks the agent lists: clipped takes, voice drift, split cut points.
- Watch each finished file in full before publishing, then tell the agent so it can set `human_watched`.

**What the agent won't do:**
- delete or overwrite source clips
- skip a checkpoint
- mark a deliverable as passing without `qc.py`
- create Drive share links

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| A render hangs at "Getting composition", or fails with "Target closed" | `REMOTION_CHROME` is unset or wrong. Redo Part A step 2 and restart Antigravity |
| `doctor.sh`: whisper not found | `pipx install openai-whisper`, then open a new terminal |
| `qc.py render` FAIL on loudness | Re-run `scripts/master.sh` on the raw render |
| A flash-frame WARN | Usually an animated transition counted as two cuts. Check `qc/<id>_transitions.jpg` |
| The rule isn't applied | Customizations → Rules → set `video-guidelines` to Always On |
| A workflow is missing from `/` | Check the file is in `.agent/workflows/` and starts with a `description:` header |
| The Drive upload fails | Run `rclone config reconnect gdrive:`. rclone's shared Google client ID is being retired, so you may need to create your own (rclone.org/drive) |
