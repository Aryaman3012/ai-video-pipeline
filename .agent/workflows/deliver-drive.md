---
description: Upload finished videos to a private Google Drive folder
---

0. Only upload deliverables whose `passes` is true in `job.json`.
1. Create the folder with the Google Drive connector (`create_file`, mimeType `application/vnd.google-apps.folder`). Note its id and URL. The connector can't upload large videos, so don't try.
2. Upload with rclone. This never creates share links:

   ```bash
   scripts/upload_drive.sh <folder_id> <file>...
   ```

   If no `gdrive` remote exists, ask the user to run `rclone config` themselves.
3. Check that each uploaded size matches the local file.
4. Give the user the folder name and URL, and say that it is private. **Do not share or create links** unless the user asks.
