# File Dropzone – Checklist

Code: `src/components/form/file-dropzone/`

## Features
- Drop area only: checks files and calls `onFiles(accepted, rejected)`
- Click, Enter / Space, drag & drop, paste
- While dragging: "Drop to add" or "not allowed" (MIME check from drag data)
- Duplicates and count against `existing`
- Sizes sm / md / lg, invalid and disabled states, custom title / hint / icon
