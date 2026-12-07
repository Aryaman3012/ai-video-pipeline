#!/usr/bin/env bash
# Trim, crop letterbox/pillarbox bars and clean audio for every clip in an EDL.
# EDL csv columns: id,source,in,out   (seconds; header row required)
# usage: scripts/prep_clips.sh edl.csv <out_dir>
set -euo pipefail
[ $# -eq 2 ] || { echo "usage: scripts/prep_clips.sh <edl.csv> <out_dir>   (edl columns: id,source,in,out with a header row)" >&2; exit 2; }
[ -f "$1" ] || { echo "prep_clips: EDL $1 not found" >&2; exit 2; }
edl="$1"; out="$2"; mkdir -p "$out"
tail -n +2 "$edl" | while IFS=, read -r id src in end; do
  [ -z "$id" ] && continue
  dur=$(python3 -c "print(round($end-$in,3))")
  crop=$(ffmpeg -ss "$in" -i "$src" -t 2 -vf cropdetect=24:2:0 -f null - 2>&1 < /dev/null | grep -o 'crop=[0-9:]*' | tail -1)
  fade=$(python3 -c "print(round($dur-0.06,3))")
  ffmpeg -v error -y -ss "$in" -i "$src" -t "$dur" -vf "${crop:-null}" \
    -c:v libx264 -crf 14 -preset slow -g 12 -pix_fmt yuv420p \
    -af "highpass=f=80,afftdn=nr=8:nf=-45,loudnorm=I=-16:TP=-1.5:LRA=7,afade=t=in:d=0.02,afade=t=out:st=$fade:d=0.06" \
    -ar 48000 -c:a aac -b:a 256k "$out/$id.mp4" < /dev/null
  echo "$id ${dur}s ${crop:-no-crop}"
done
