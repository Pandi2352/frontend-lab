# Component patterns & a11y widgets

Reusable components that are flexible, accessible and hard to misuse.

## API patterns
- Controlled vs uncontrolled
  - `value` / `defaultValue` / `onChange`, support both
- Compound components
  - `Tabs.List`, `Tabs.Panel` sharing state through context
- Headless hooks
  - `useCombobox` for logic, separate styled component
- Slots and render props
  - Let users customize rows, empty states, icons
- Polymorphic components
  - `as="a"` / `as={Link}` with correct props
- Good defaults
  - Few required props, safe behavior out of the box

## Widgets (WAI-ARIA patterns)
- Dialog / modal
  - Focus trap, return focus on close, Escape
  - Scroll lock, inert background
- Menu button
  - Arrow keys, type-ahead, Escape, roles menu / menuitem
- Combobox
  - Input + listbox, aria-activedescendant, async options
- Tabs, accordion, disclosure
  - Arrow keys between tabs, aria-expanded / aria-controls
- Tooltip vs toggletip vs popover
  - Hover hints vs click-to-show info vs interactive panels
- Toasts
  - Live regions, pause on hover, no auto-hide for errors
- Date picker grid
  - Arrow keys by day / week, Page Up / Down by month
- Drawer and command palette
  - Same rules as dialogs, fuzzy search for commands

## Overlays
- Positioning
  - Flip and shift near the edges (Floating UI)
- Native platform
  - `<dialog>` and the popover API
- Stacking
  - z-index scale, portals, nested overlays
- Dismissal
  - Click outside, Escape, scroll / resize handling

## Lists & tables
- Virtualization
  - Render only visible rows for thousands of items
- Data table
  - Sort, filter, paginate, select rows
- Drag and drop
  - Always with a keyboard alternative
- Infinite scroll
  - With a "Load more" button fallback

## Build
- Headless Combobox
  - Logic hook + styled version + async search
- Modal system
  - Stacked modals, confirm dialogs, async confirm

## Related
- [UI components](/roadmap/ui-components)
- [Hooks](/roadmap/hooks)
- [Design tokens & theming](/roadmap/design-tokens)
