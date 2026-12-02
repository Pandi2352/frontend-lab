# File Upload – Checklist

Code: `src/components/form/file-upload/`

## 1. Picking files
- Click to browse (hidden native file input)
- Drag and drop, highlighted while dragging
- Paste from the clipboard (e.g. a screenshot)
- Enter / Space on the drop area opens the browser
- Same file can be picked again

## 2. Checks (with a message per file)
- Config from props: `<FileUpload accept={['.pdf', '.docx']} maxSize={5 * MB} maxFiles={1} multiple={false} onFilesSelected={…} />`
- File type – `accept` as a list or the attribute string (extensions, "image/*", MIME types)
- Real type from the file's first bytes (`checkContent`): renamed programs / fake images rejected
- File size – `maxSize` and `minSize`, shown as "2 MB"
- Empty (0 byte) files rejected
- `onFilesSelected(accepted, rejected)` after every pick
- Number of files – `maxFiles`, extra files listed as not added
- Duplicates skipped – "already added"
- Readable type names – `acceptLabel` or made from accept

## 3. Preview
- One image: big preview with Edit, Replace, Remove
- Many files: list with thumbnail or file icon, name, size
- Round preview for round crops
- Preview URLs released when a file is removed
- Download button per file
- `compressImages` shrinks images before adding them (when not cropping)
- "Checking files…" while files are checked

## 4. Cropping
- Images go through the cropper first – `crop={{ aspect, shape }}`
- Several images are cropped one after another
- Edit re-crops an added image
- Cancel skips that image

## 5. Field
- Label, required star, optional marker, hidden label
- Error (own checks first, then the form's), helper text below
- Hint line: types · size · max files
- Disabled
- `onBlur` when focus leaves (not while cropping)
- Added / removed announced to screen readers
- React Hook Form – `Controller` (value is `File[]`)
