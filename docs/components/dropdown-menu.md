# Dropdown Menu – Checklist

Code: `src/components/ui/dropdown-menu/`

## Features
- Menu button: items with icon, description, hint, danger, disabled
- Separators and group labels
- Keyboard: ↓ / ↑ open, arrows wrap, Home / End, type-ahead, Escape / Tab
- `role="menu"` / `menuitem`, roving focus
- Align start / end, open up or down, outside click closes
- Rendered in a portal with fixed position: never cut off by scroll areas (tables, cards, dialogs)
- Flips up when there is no room below, stays inside the window, scrolls itself if neither fits
- Follows the button on scroll / resize; closes when the button scrolls out of view
