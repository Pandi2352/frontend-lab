# File Upload Button – Checklist

Code: `src/components/form/file-upload-button/`

## Features
- Button opens the picker; variants outline / solid / ghost, sizes, icon
- Chosen files as chips: type, name, size, remove
- "Change file" for single, hides at `maxFiles`
- Rules from props: `accept` (extensions + MIME), `maxSize`, `minSize`, `checkContent` (real type from the first bytes), empty and duplicate files
- Loading spinner, announcements
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
