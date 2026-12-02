# Accessibility

Usable with keyboard, screen readers, zoom and every ability – WCAG 2.2 AA.

## Basics done right
- Semantics first
  - Native elements before ARIA; no div buttons
- Names
  - Every control has an accessible name; images have alt text (or alt="")
- Focus
  - Always visible, logical tab order, skip link
- Structure
  - One h1, heading levels in order, landmarks (header, nav, main)

## Interactive
- Keyboard
  - Every widget follows its WAI-ARIA pattern
- Focus management
  - Route changes, dialogs, deleted items, form errors
- Announcements
  - Live regions: status for info, alert for errors
- Pointer
  - Targets at least 24×24 px, no drag-only actions

## Visual
- Contrast
  - 4.5:1 for text, 3:1 for UI parts and focus rings
- Zoom and reflow
  - 200% zoom and 320 px width without horizontal scroll
- Color
  - Never the only way to show meaning (add text / icons)
- Preferences
  - prefers-reduced-motion, forced colors / high contrast

## Forms
- Labels and errors
  - Visible labels, required marked, errors linked and announced
- Help
  - Error summary, autocomplete attributes, no surprise timeouts

## Testing
- Automated
  - axe in DevTools and in tests (catches ~30–40%)
- Keyboard
  - Walk every flow with Tab, Enter, Space, arrows, Escape
- Screen readers
  - NVDA + Chrome, VoiceOver + Safari, TalkBack on Android
- Documentation
  - Accessibility statement and known issues

## Build
- Audit this lab
  - axe + keyboard + screen reader, fix every issue found

## Related
- [UI components](/roadmap/ui-components)
- [Responsive design](/roadmap/responsive-design)
- [Design tokens & theming](/roadmap/design-tokens)
