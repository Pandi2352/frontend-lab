# File Input – Checklist

Code: `src/components/form/file-input/`

## Features
- Real `<input type="file">` styled with Tailwind `file:`
- Rules from props: `accept` (extensions + MIME), `maxSize`, `minSize`, `checkContent` (real type from the first bytes), empty and duplicate files
- Multiple + `maxFiles`; each invalid file has its own reason
- Clear button; same file can be chosen again; Cancel keeps the old pick
- Chosen names and sizes below
- `onFilesSelected(accepted, rejected)`
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
