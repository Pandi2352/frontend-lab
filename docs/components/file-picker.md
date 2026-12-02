# File Picker – Checklist

Code: `src/components/form/file-picker/`

## Features
- Sources: Browse, Take a photo (phone camera, `capture`), Paste (clipboard API)
- Sources hidden when not possible (camera without images, no clipboard read)
- Drop anywhere on the panel
- Single (replace) or many (`maxFiles`)
- Large thumbnails with type badge, remove
- Rules from props: `accept` (extensions + MIME), `maxSize`, `minSize`, `checkContent` (real type from the first bytes), empty and duplicate files
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
