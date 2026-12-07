#!/usr/bin/env bash
# Speed a finished video up without pitch shift. 24 fps x 1.25 = 30 fps keeps every frame.
# usage: scripts/speed.sh in.mp4 out.mp4 [factor=1.25]
set -euo pipefail
[ $# -ge 2 ] || { echo "usage: scripts/speed.sh <in.mp4> <out.mp4> [factor=1.25]" >&2; exit 2; }
[ -f "$1" ] || { echo "speed: $1 not found" >&2; exit 2; }
in="$1"; out="$2"; k="${3:-1.25}"
fps=$(ffprobe -v error -select_streams v:0 -show_entries stream=r_frame_rate -of csv=p=0 "$in")
newfps=$(python3 -c "from fractions import Fraction as F;print(float(F('$fps')*F('$k')))")
ffmpeg -v error -y -i "$in" -filter_complex "[0:v]setpts=PTS/$k[v];[0:a]atempo=$k[a]" -map "[v]" -map "[a]" \
  -r "$newfps" -c:v libx264 -crf 16 -preset slow -pix_fmt yuv420p -c:a aac -b:a 320k -movflags +faststart "$out"
echo "$out $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")s @ ${newfps}fps"
