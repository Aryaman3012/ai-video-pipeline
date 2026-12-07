#!/usr/bin/env bash
# Word-timestamped Whisper transcripts for every .mp4 in a folder.
# usage: scripts/transcribe.sh <clips_dir> <out_dir> [model=small.en]
set -euo pipefail
[ $# -ge 2 ] || { echo "usage: scripts/transcribe.sh <clips_dir> <out_dir> [model=small.en]   e.g. scripts/transcribe.sh jobs/x/clips jobs/x/transcripts" >&2; exit 2; }
[ -d "$1" ] || { echo "transcribe: clips dir $1 not found" >&2; exit 2; }
command -v whisper >/dev/null || { echo "transcribe: whisper missing -> pipx install openai-whisper" >&2; exit 2; }
clips="$1"; out="$2"; model="${3:-small.en}"
mkdir -p "$out"
for f in "$clips"/*.mp4; do
  name=$(basename "${f%.mp4}")
  [ -f "$out/$name.json" ] && continue
  whisper "$f" --model "$model" --language en --output_dir "$out" --output_format json --word_timestamps True --fp16 False >/dev/null 2>"$out/$name.err" || { echo "transcribe: whisper failed on $f, see $out/$name.err" >&2; exit 1; }
  rm -f "$out/$name.err"
  python3 -c "import json,sys;print(sys.argv[2]+' :: '+json.load(open(sys.argv[1]))['text'].strip())" "$out/$name.json" "$name"
done
