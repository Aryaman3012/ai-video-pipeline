# Setup and onboarding guide for the Antigravity agent

**Where the repo is:** on Aryaman's Mac, at

```
/Users/aryaman/Downloads/Oct 29 - 14_10/reel-harness
```

The path contains spaces, so always quote it. The repo has no online copy yet. On any other machine, copy this folder over first.

**Handover message** (for the user to paste into Antigravity's agent chat, with this folder open as the workspace):

```text
The video-production harness repo is at "/Users/aryaman/Downloads/Oct 29 - 14_10/reel-harness". Read ANTIGRAVITY.md in that folder and follow it, steps 1 to 9. Ask me only at the steps marked ASK THE USER.
```

---

You are the Antigravity agent, and this workspace is a playbook for making new videos, and editing existing ones, from AI-generated clips and a script. It contains:

- **Standards:** `.agent/rules/video-guidelines.md`, which should be always on
- **Procedures:** `.agent/workflows/`, run as slash commands
- **Tools:** `scripts/`
- **Job state:** `jobs/<name>/`

Work through steps 1–9 in order. Do everything yourself, except the steps marked **ASK THE USER**: those need a password, a browser sign-in, or an Antigravity settings screen you can't reach. Tell the user exactly what to do and wait for them to confirm.

After step 9 you are done. Don't start a video job until the user gives you one with `/new-video` or `/edit-video`.

Keep a short status line per step (PASS / FIXED / WAITING ON USER / FAILED) for the report at step 9.

---

## 1. Confirm the workspace

1. Run `pwd`, and check that the folder contains `.agent/rules/video-guidelines.md`, `.agent/workflows/` and `scripts/doctor.sh`.
2. If they're missing, the open workspace is a different folder:
   1. Check the repo exists: `ls "/Users/aryaman/Downloads/Oct 29 - 14_10/reel-harness/.agent"`. If it doesn't, tell the user and stop.
   2. **ASK THE USER** to choose File → Open Folder in Antigravity and select `/Users/aryaman/Downloads/Oct 29 - 14_10/reel-harness`. Antigravity only loads the rule and workflows from the open workspace.
   3. Stop until they've reopened it.
3. If this folder came from a copy rather than `git clone`, run `git status`. If it isn't a git repo, run `git init && git add -A && git commit -m "Import reel harness"`, because the job routine commits after every session.

## 2. Install the tools

1. Run `scripts/doctor.sh` to see what's missing. It prints one fix line per problem.
2. Install whatever it lists:
   - Homebrew packages: `brew install ffmpeg node pipx rclone`
   - Whisper: `pipx install openai-whisper`, then `pipx ensurepath`
3. If `brew` itself is missing, **ASK THE USER** to install Homebrew from https://brew.sh, since it needs their Mac password. Then continue.
4. If `ffmpeg` is older than 6.0 (doctor says it lacks `blurdetect`), run `brew upgrade ffmpeg`.

## 3. Set up the render browser

Remotion's bundled browser crashes on some Macs, so give it its own:

1. Run `npx @puppeteer/browsers install chrome-headless-shell@stable --path "$HOME/.cache/puppeteer"`.
2. Take the executable path it prints (it ends in `chrome-headless-shell`) and add it to `~/.zshrc`, only if a `REMOTION_CHROME` line isn't there already:

   ```bash
   grep -q REMOTION_CHROME ~/.zshrc || echo 'export REMOTION_CHROME="<printed path>"' >> ~/.zshrc
   ```

3. Run `export REMOTION_CHROME="<printed path>"` in the current terminal as well.
4. Check it works. In `examples/heyanaya-script2/remotion`, run `npm install`, then:

   ```bash
   npx remotion compositions src/index.ts
   ```

   It should list `Reel16x9`, `Reel9x16`, `Info9x16` and `Reel1x1`. If it hangs or prints "Target closed", the browser path is wrong: redo step 3.

## 4. Optional: Google Drive delivery

Skip this step unless the user wants videos delivered to Drive.

1. Run `rclone listremotes`. If `gdrive:` is listed, run `rclone lsd gdrive: --max-depth 1` to check it still works, and you're done.
2. Otherwise **ASK THE USER** to run `rclone config` in a terminal:
   - choose `n` for a new remote, name it `gdrive`, storage type `drive`, and accept the defaults
   - when the browser opens, sign in with their work Google account

   A Google sign-in is theirs to complete. Never type credentials yourself. Then re-check with `rclone lsd gdrive: --max-depth 1`.
3. Never run `rclone link` and never change sharing. Uploads stay private (guidelines §8).

## 5. Check the environment

1. Run `scripts/doctor.sh` again. It must end with `OK environment ready`.
2. Fix any FAIL using its fix line. A remaining WARN is fine if it's only about Drive and the user skipped step 4.
3. The doctor also runs the three self-checks (`match_script.py`, `captions.py`, `qc.py` with `--selftest`). Every one must pass.

## 6. Check that the rule and workflows are loaded

1. **Rule.** Check whether `video-guidelines` is applied to you right now. Do you see its text ("Video production guidelines", sections 0–9) as an active rule, beyond having read the file? If it isn't active, **ASK THE USER** to open the agent panel → `…` → Customizations → Rules and set `video-guidelines` to **Always On**.
2. **Workflows.** **ASK THE USER** to type `/` in the agent chat and confirm these seven appear: `new-video`, `order-clips`, `storyboard`, `build-video`, `export-formats`, `edit-video`, `deliver-drive`. If any is missing, check the file is in `.agent/workflows/` and starts with a `description:` header. Then ask them to reload the window.
3. **Terminal commands.** Every video job runs `ffmpeg`, `whisper`, `npx remotion`, `python3` and `rclone`. **ASK THE USER** to set Settings → Agent → terminal command policy to **Auto**, or to **Request review** if they'd rather approve each command.

## 7. Learn the playbook

1. Read `.agent/rules/video-guidelines.md` in full. Pay most attention to:
   - §0: job state, the session routine and the hard rules
   - §2: ordering clips
   - §7: quality control and the six review points
   - §8: delivery
2. Read every file in `.agent/workflows/`. `new-video.md` and `edit-video.md` are the entry points; the rest are their stages.
3. Run each script in `scripts/` without arguments and read its usage line. Read the source only if a script fails.
4. Read `templates/job.json` and `templates/progress.md`.
   - Every job is a copy of these in `jobs/<name>/`.
   - Paths in `job.json` are relative to the job folder.
   - Commands run from the repo root.
5. Skim `examples/heyanaya-script2/remotion/src/timeline.ts`, `Reel.tsx` and `scenes/Split.tsx`. New videos copy this project and replace the timeline, scenes, theme and logos. Never re-render the example as if it were a new job.
6. Read `docs/PROCESS.md` to see how the first video was made and why each rule exists.

## 8. Commit the setup

If steps 1–7 changed anything in the repo (for example `package-lock.json`), commit it with the message `Antigravity setup`. Don't commit `node_modules/` or anything under `out/`; `.gitignore` already excludes them.

## 9. Report to the user

Send one short message containing:

1. The status line for each of steps 1–8.
2. Anything still waiting on the user, and exactly what they need to do.
3. How a job will run:
   - `/new-video` with the script link, clips folder, brand files, formats, speeds, end-card text and delivery folder
   - you stop for approval after the clip order and again after the storyboard
   - the user does the by-ear checks you list and watches every final file in full before publishing
   - "Continue job `<name>`" resumes from `jobs/<name>/progress.md`
4. What you won't do:
   - delete or overwrite source clips
   - skip a checkpoint
   - mark a deliverable as passing without `scripts/qc.py`
   - create Drive share links

---

## Troubleshooting

| Symptom | Fix |
|---|---|
| A render hangs at "Getting composition", or fails with "Target closed" | `REMOTION_CHROME` is unset or wrong. Redo step 3, then open a new terminal |
| `whisper: command not found` after installing | Run `pipx ensurepath`, then open a new terminal |
| `qc.py render` FAIL on loudness | Re-run `scripts/master.sh` on the raw render |
| A flash-frame WARN | Usually an animated transition counted as two cuts. Check `qc/<id>_transitions.jpg` |
| The rule isn't applied | Ask the user: Customizations → Rules → `video-guidelines` → Always On |
| A workflow is missing from `/` | Check its file is in `.agent/workflows/` with a `description:` header, then ask the user to reload |
| The Drive upload fails with an auth error | Ask the user to run `rclone config reconnect gdrive:`. rclone's shared Google client ID is being retired, so they may need their own (rclone.org/drive) |
