#!/usr/bin/env bash
# Copy files into an existing Google Drive folder with rclone. Never creates share links.
# usage: scripts/upload_drive.sh <drive_folder_id> <file>...   (env RCLONE_REMOTE=gdrive)
set -euo pipefail
[ $# -ge 2 ] || { echo "usage: scripts/upload_drive.sh <drive_folder_id> <file>...   (folder id is the last part of the folder URL)" >&2; exit 2; }
command -v rclone >/dev/null || { echo "upload_drive: rclone missing -> brew install rclone, then rclone config" >&2; exit 2; }
folder="$1"; shift; remote="${RCLONE_REMOTE:-gdrive}"
for f in "$@"; do
  rclone copyto "$f" "$remote:$(basename "$f")" --drive-root-folder-id="$folder" --drive-chunk-size 64M 2>&1 | grep -v NOTICE || true
done
rclone lsl "$remote:" --drive-root-folder-id="$folder" 2>&1 | grep -v NOTICE
