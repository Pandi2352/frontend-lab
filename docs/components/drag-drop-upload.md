# Drag Drop Upload – Checklist

Code: `src/components/form/drag-drop-upload/`

## Features
- Drag & drop several files, sent with the form (`File[]`)
- Rules from props: `accept` (extensions + MIME), `maxSize`, `minSize`, `checkContent` (real type from the first bytes), empty and duplicate files
- Counter "2 / 3", list with thumbnails
- Move up / down to order, remove one, remove all
- Each invalid file listed with its reason
- Label, required star / "(optional)", helper and error below (own file messages first), no glow
- React Hook Form `Controller` (value, onChange, onBlur, ref), disabled
