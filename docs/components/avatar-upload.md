# Avatar Upload – Checklist

Code: `src/components/form/avatar-upload/`

## 1. Avatar
- Round photo, sizes md, lg, xl
- Initials when there is no photo – `displayName`
- Person icon when there is no name either
- Photo from the server – `imageUrl`
- Alt text "Photo of Arjun Kumar"

## 2. Changing the photo
- Click the avatar or "Upload photo" / "Change"
- Drop a photo on the avatar
- Camera overlay on hover, keyboard focus and drag
- Always cropped to a circle first
- Edit re-crops, Remove clears it
- Type and size checked – `accept`, `maxSize`

## 3. Field
- Label and helper text next to the avatar
- Error message, red ring
- Disabled
- Value is a `File` or `null` – `value`, `onChange`
- Changes announced to screen readers
- React Hook Form – `Controller`
