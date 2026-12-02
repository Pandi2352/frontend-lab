# Dialog / Modal – Checklist

Code: `src/components/ui/dialog/`

## Basics
- Native `<dialog>` with `showModal()`: browser focus trap, page behind is inert, top layer (no z-index fights), focus returns to the opener
- Controlled: `open` + `onOpenChange`
- Title (accessible name, can be visually hidden) and description (`aria-describedby`)
- Body, plus a footer for actions (right-aligned; stacked full width on phones)

## Sizes & layout
- Sizes sm / md / lg / xl / full
- Full screen on phones by default (`fullScreenOnMobile`)
- Header and footer stay put, body scrolls (`scroll="inside"`) or the whole dialog scrolls (`scroll="outside"`)
- `dvh` units so mobile browser bars never cut it off

## Closing
- Escape, outside click (backdrop) and the X button
- Outside click ignored when the press started inside (selecting text then releasing outside)
- Each can be turned off (`closeOnEscape`, `closeOnOutsideClick`, `showCloseButton`)
- `dismissible={false}` for required decisions: only the footer can close it
- `onBeforeClose` returns false (or a promise) to stay open, e.g. "Discard unsaved changes?"
- Closed by a `<form method="dialog">` too (prop kept in sync)

## Focus & a11y
- First focusable element gets focus, or `initialFocus` (CSS selector or "dialog")
- `role="alertdialog"` for interrupting confirmations
- Close button labelled "Close"; visible focus rings
- Dialogs can open on top of dialogs (native stacking)

## Motion & page
- Fade + scale in and out (@starting-style), off with reduced motion
- Page behind does not scroll (`useScrollLock`, counts nested locks)
