# Multiple File Upload – Checklist

Code: `src/components/form/multiple-file-upload/`

## Features
- Many files upload in parallel (concurrency, default 2) – value `UploadItem[]`
- Each file checked on its own; rejected ones listed with reasons, dismissible
- Limits: count, size each, total size, duplicates
- Compress images before upload
- Per file: pause, resume, cancel, retry, rename, replace (checked), preview, details, remove
- Totals, sort, counter "3 / 10"
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
