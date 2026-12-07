---
name: video-production
description: Make, edit or adapt short videos and reels from AI-generated clips and a script, such as podcast-style ads, informational reels, 16:9/9:16/1:1 formats, speed variants, unbranded cuts, storyboards and Drive delivery. Use whenever someone asks to order clips to a script, storyboard a video, build or render a reel in Remotion, make a format or variant of an existing video, or QC a finished video.
---

# Video production

This repo is a playbook. Read these files when you need them rather than all at once:

- **Standards (read first for any video task):** `.agent/rules/video-guidelines.md`. Section 0 is the session routine and job state.
- **Procedures:** `.agent/workflows/*.md`. Use `new-video.md` for a new video and `edit-video.md` for a variant of an existing one. The others are its stages: order-clips, storyboard, build-video, export-formats, deliver-drive.
- **Tools:** `scripts/`. Run them; you don't need to read them. Each prints its usage when run without arguments. Run `scripts/doctor.sh` first.
- **Job state:** `jobs/<name>/job.json` and `progress.md`, created from `templates/`.
- **Reference project:** `examples/heyanaya-script2/remotion`. Copy it and adapt it.
