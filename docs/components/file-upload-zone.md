# File Upload Zone – Checklist

Code: `src/components/form/file-upload-zone/`

## Features
- Combined interface: FileDropzone + Alert + UploadQueue + UploadedFileList + UploadSuccess
- In-progress files in the queue panel, finished ones in the list
- Cancel all / retry all, "N files uploaded" message
- Dropzone shrinks once files are added, hides at the max
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
