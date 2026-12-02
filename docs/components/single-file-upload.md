# Single File Upload – Checklist

Code: `src/components/form/single-file-upload/`

## Features
- Uploads one file right away (value `UploadItem | null`)
- Rules from props: `accept` (extensions + MIME), `maxSize`, `minSize`, `checkContent` (real type from the first bytes), empty and duplicate files
- Optional image compression before upload
- Progress with speed and time left; pause / resume (chunked), cancel, retry, timeout
- Replace keeps the old file when the new one is invalid
- Rename, download, preview, details (metadata, checksum, link expiry)
- Asks before removing an uploaded file
- Form rule: `uploadsReady` blocks Next while uploading or failed
- Own `transport` (XHR to your API) or the mock server
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
