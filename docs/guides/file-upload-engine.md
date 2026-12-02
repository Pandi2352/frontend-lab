# File Upload Engine – Notes

Code: `src/lib/files/` (no UI, used by every upload component)

## Validation – `checkFiles(files, rules, existing)`
- Extension and MIME type (`accept`), real type from the first bytes (magic numbers): a renamed .exe or a fake .png is caught
- Size min / max, empty files, max files, duplicates (name + size + date) against files already added
- Each file gets its own reasons, so valid files are kept
- The server must check again: the browser can be bypassed

## Uploading – `useUploadQueue({ items, onChange })`
- The list of `UploadItem`s is the value, so it lives in the form
- Concurrency limit, queue, progress, speed, timeout
- Pause / resume from the last stored chunk, cancel, retry from the start
- Leaving the step pauses running uploads instead of failing them
- `uploadsReady(items)` – form rule: blocks Next / Submit while uploading, paused or failed

## Transports
- `mockTransport` – pretend server: 256 KB chunks, signed URL, virus scan
  - name contains "fail" -> network error, "slow" -> timeout, EICAR test file -> blocked by the scan
- `uploadWithXhr(url)` – real upload with progress and cancel (fetch has no upload progress)
- `getSignedUrl` – short-lived upload URL (15 min) from the server

## Other helpers
- `compressImage` – resize (longest side) and re-encode, keeps PNG transparency, never makes a file bigger
- `extractMetadata` – image size, PDF pages, SHA-256 checksum
- `downloadFile` – object URL for local files, credentialed fetch for stored files (no token in links)
- `objectUrlFor` / `releaseObjectUrl` – one preview URL per file, freed on remove
- `formatBytes`, `middleTruncate`, `kindOf`, `describeAccept`

## Security
- Identity documents only when needed; stored encrypted with access control and short-lived links
- Malware scanning on the server before a file is available
- PDF previews only for picked files or trusted URLs
