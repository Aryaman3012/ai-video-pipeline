#!/usr/bin/env bash
# Word-timestamped Whisper transcripts for every .mp4 in a folder.
# usage: scripts/transcribe.sh <clips_dir> <out_dir> [model=small.en]
set -euo pipefail
clips="$1"; out="$2"; model="${3:-small.en}"
mkdir -p "$out"
for f in "$clips"/*.mp4; do
  name=$(basename "${f%.mp4}")
  [ -f "$out/$name.json" ] && continue
  whisper "$f" --model "$model" --language en --output_dir "$out" --output_format json --word_timestamps True --fp16 False >/dev/null 2>&1
  python3 -c "import json,sys;print(sys.argv[2]+' :: '+json.load(open(sys.argv[1]))['text'].strip())" "$out/$name.json" "$name"
done
