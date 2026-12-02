# Button – Checklist

Code: `src/components/ui/button/`

## 1. Basic structure
- Reusable Button component
- TypeScript props – `ButtonProps<E>`
- Default `type="button"`
- children
- className
- Native HTML button attributes
- onClick
- id, name, value
- title, aria-label
- Remaining props forwarded

## 2. Variants
- Primary
- Secondary
- Tertiary
- Outline
- Ghost
- Link
- Danger
- Success
- Warning

## 3. Sizes
- xs, sm, md, lg, xl
- Custom width – `className="w-48"`
- Full width – `fullWidth`
- Icon-only sizing – square at every size

## 4. States
- Default
- Hover – pointer cursor
- Active / pressed
- Focus-visible ring (keyboard only)
- Disabled – not-allowed cursor
- Loading – wait cursor
- Selected / toggle – `selected`, `aria-pressed`
- Read-only – not applicable, use `disabled`

## 5. Icons & content
- Left icon
- Right icon
- Icon-only – `icon`
- Icon + text
- Custom icon size – `<HiPlus className="size-6" />`
- Icon spacing – gap per size
- Loading spinner
- Loading text – `loadingText`
- Custom React components as children

## 6. Loading
- `loading` prop
- Blocked during loading, stays focusable
- Spinner
- Hide or keep text – `loadingPosition`
- No repeated submissions
- Async onClick – loading is automatic
- Loading ends when the Promise finishes
- API failure does not leave it stuck

## 7. Accessibility
- Keyboard (Tab)
- Enter
- Space
- Visible focus ring
- Disabled behaviour (buttons and links)
- aria-label for icon-only (dev warning)
- aria-busy while loading
- Screen readers – loading announced, icons hidden
- Color contrast
- Touch target – 44px tap area on touch screens

## 8. Advanced
- Tooltip – `tooltip`
- Confirm before destructive action – `ConfirmButton`
- External link – `as="a"`, auto `rel`
- React Router – `as={Link}`
- Custom HTML attributes
- Style overrides – className wins (tailwind-merge)
- Theme variations – variants in `buttonStyles.ts`
- Dark mode – `dark:` classes
- Responsive sizing – `className="md:h-12 md:px-6"`
- Button groups – `ButtonGroup`

## 9. Forms
- Submit button
- Reset button
- Normal button
- No accidental submit
- React Hook Form – `loading={isSubmitting}`
- Disabled while submitting
- Loading state while submitting
- No duplicate submit (click or Enter)

## 10. Quality
- Tailwind classes only, no custom CSS
- Variant and size styles in one file
- No duplicated classes
- TypeScript types
- No extra re-renders
- Only `tailwind-merge` added
- Naming conventions
- Clean structure
- Props documented – comments in `Button.tsx`
- Usage examples – top of `Button.tsx`
