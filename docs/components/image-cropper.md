# Image Cropper – Checklist

Code: `src/components/form/image-cropper/` · Used by File Upload and Avatar Upload

## 1. Popup
- Native `<dialog>`: focus stays inside, Escape cancels
- Border only, no shadow
- Cancel and Apply buttons

## 2. Cropping
- Drag the image to move it (mouse and touch)
- Zoom with the slider, + / − buttons or the mouse wheel (100% to 400%)
- Rotate 90°
- Reset zoom and position
- The image always covers the frame (can't drag it out)
- Round or rectangle frame – `shape`
- Any ratio – `aspect` (1, 16 / 9 …)
- Rule-of-thirds guides on rectangles
- Dark mask outside the frame

## 3. Keyboard
- Arrow keys move (Shift: bigger steps)
- + / − zoom
- Zoom slider says the percentage

## 4. Output
- New `File` with "-cropped" in the name
- Size – `outputSize` (width in px)
- Type – `outputType` JPG, PNG or WEBP
- White background for JPG (no black corners)
- High quality scaling
