#!/usr/bin/env bash
# Environment check. Run first in every workflow; exits non-zero with one fix line per problem.
# usage: scripts/doctor.sh
here="$(cd "$(dirname "$0")" && pwd)"; bad=0
need() { command -v "$1" >/dev/null 2>&1 || { echo "FAIL  $1 not found -> $2"; bad=1; }; }
need ffmpeg  "brew install ffmpeg"
need ffprobe "brew install ffmpeg"
need whisper "pipx install openai-whisper"
need node    "brew install node"
need npx     "brew install node"
need python3 "xcode-select --install"
ffmpeg -hide_banner -filters 2>/dev/null | grep -q blurdetect || { echo "FAIL  ffmpeg lacks blurdetect -> brew upgrade ffmpeg (needs 6.0+)"; bad=1; }
if [ -z "${REMOTION_CHROME:-}" ]; then
  echo "WARN  REMOTION_CHROME unset -> fine if Remotion's bundled Chrome works; if renders hang or crash: npx @puppeteer/browsers install chrome-headless-shell@stable and export REMOTION_CHROME=<printed path>"
elif [ ! -x "$REMOTION_CHROME" ]; then
  echo "FAIL  REMOTION_CHROME=$REMOTION_CHROME is not an executable -> fix the path"; bad=1
fi
if command -v rclone >/dev/null 2>&1; then
  rclone listremotes 2>/dev/null | grep -q "^${RCLONE_REMOTE:-gdrive}:" || echo "WARN  no rclone remote '${RCLONE_REMOTE:-gdrive}:' -> run rclone config (only needed for Drive delivery)"
else
  echo "WARN  rclone not found -> brew install rclone (only needed for Drive delivery)"
fi
for t in match_script captions qc; do
  python3 -I "$here/$t.py" --selftest >/dev/null 2>&1 || { echo "FAIL  $t.py selftest -> run: python3 -I scripts/$t.py --selftest"; bad=1; }
done
[ $bad -eq 0 ] && echo "OK    environment ready (read any WARN above)"
exit $bad
