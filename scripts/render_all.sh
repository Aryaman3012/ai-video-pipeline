#!/usr/bin/env bash
# Render compositions, loudness-master them, and make sped-up copies.
# usage: scripts/render_all.sh <remotion_dir> <name-prefix> <Composition>... (env SPEED=1.25, set SPEED= to skip)
# Needs REMOTION_CHROME if the bundled headless shell crashes (see README).
set -euo pipefail
[ $# -ge 3 ] || { echo "usage: scripts/render_all.sh <remotion_dir> <name-prefix> <Composition>...   e.g. scripts/render_all.sh jobs/x/remotion x Reel16x9 Reel9x16" >&2; exit 2; }
[ -f "$1/package.json" ] || { echo "render_all: $1 is not a Remotion project (no package.json); run npm install there first" >&2; exit 2; }
here="$(cd "$(dirname "$0")" && pwd)"; proj="$1"; prefix="$2"; shift 2
cd "$proj"; mkdir -p out
for comp in "$@"; do
  npx remotion render "$comp" "out/raw-$comp.mp4" --log=error
  "$here/master.sh" "out/raw-$comp.mp4" "out/$prefix-$comp.mp4"
  rm "out/raw-$comp.mp4"
  [ -n "${SPEED-1.25}" ] && "$here/speed.sh" "out/$prefix-$comp.mp4" "out/$prefix-$comp-${SPEED-1.25}x.mp4" "${SPEED-1.25}"
done
ls -la out
