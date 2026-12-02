# Drawer / Sheet – Checklist

Code: `src/components/ui/drawer/`

## Basics
- Panel that slides in from a screen edge, on the native `<dialog>`
- Controlled: `open` + `onOpenChange`; title, description, body, footer
- Modal (backdrop, focus trap, page inert) or `modal={false}` side panel (page stays usable)

## Sides & sizes
- Sides: right, left, top, bottom
- Sizes sm / md / lg / xl / full (width for left / right, height for top / bottom)
- Phones: left / right drawers take the full width; bottom drawer is a sheet with rounded top and a grab handle

## Closing
- Escape (also for non-modal), outside click (modal), X button
- Swipe / drag toward the edge to close (handle or header); follows the finger, snaps back if not far enough, fast flick closes
- `dismissible={false}`, `onBeforeClose` (unsaved changes), each close way can be turned off

## Layout & a11y
- Header and footer stay, body scrolls with the thin scrollbar
- `initialFocus`; focus returns to the opener; labelled by its title
- Slide in / out animation, off with reduced motion; page scroll locked when modal

## Used in
- Data table: employee details drawer opened from the URL (`?employee=EMP-1001`): linkable, back button closes it, loading and "not found" states
