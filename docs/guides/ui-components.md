# UI Components

The reusable, business-free components every project needs, grouped by purpose. Build each once with every state, variant, size, keyboard support and ARIA, then reuse them in every project.

> Every component: typed props, `className` passthrough (merged with `cn()`), ref, variants and sizes, disabled / loading / invalid states where they apply, keyboard + screen reader support, design tokens only, and an entry on the kitchen-sink page.

## Summary

| Group | Components |
| --- | --- |
| Actions | Button, IconButton, ButtonGroup, Link, CopyButton, ConfirmButton |
| Form controls | Input, PasswordInput, SearchInput, NumberInput, Textarea, Select, Combobox, MultiSelect, Checkbox, RadioGroup, Switch, Slider, DatePicker, DateRangePicker, TimePicker, FileUpload, OtpInput, TagInput |
| Form structure | Label, Field (label + control + help + error), FormMessage, ErrorSummary, Fieldset, FormActions |
| Overlays | Dialog, AlertDialog / ConfirmDialog, Sheet / Drawer, Popover, Tooltip, DropdownMenu, ContextMenu, CommandPalette |
| Navigation | Sidebar, Navbar, Breadcrumbs, Tabs, Pagination, Stepper, Link list / menu, SkipLink |
| Data display | Table / DataTable, Card, List, Badge, StatusBadge, Avatar, AvatarGroup, Tag / Chip, Stat card, Timeline, DescriptionList, Kbd, Code block |
| Feedback | Alert, Toast / Toaster, Spinner, Progress (bar / circle), Skeleton, EmptyState, ErrorState, LoadingState, Banner (offline / maintenance) |
| Layout | PageContainer, PageHeader, PageSection, Stack, Grid, Divider, ScrollArea, Accordion, Collapsible, Resizable panels |
| Media | Image (with fallback), FilePreview, Carousel (optional), Video (optional) |
| Utility | Portal, VisuallyHidden, FocusTrap, ErrorBoundary, Theme toggle, DateTime (formatted), RelativeTime |

## Actions

- Button
  - Variants: primary, secondary, outline, ghost, link, danger; sizes; full width
  - Loading (spinner + text, no double click), disabled, left / right icon
  - Renders as a link (`as` / `asChild`) with the same look
- IconButton
  - Required `aria-label`, tooltip, same sizes as Button, round or square
- ButtonGroup
  - Attached buttons, segmented control (single / multiple selection)
- CopyButton
  - Copied state, error when blocked, accessible announcement
- ConfirmButton
  - Second click or dialog to confirm destructive actions

## Form controls

- Input
  - Label, placeholder, helper, error, prefix / suffix, icons, clear button, counter, sizes
- PasswordInput
  - Show / hide, caps lock warning, strength meter (optional)
- SearchInput
  - Debounced, clear, shortcut hint, loading
- NumberInput
  - Min / max / step, steppers, locale formatting, no scroll-wheel surprises
- Textarea
  - Auto-grow, counter, max length
- Select (custom listbox) and Combobox
  - Search, groups, async options, create option, keyboard (arrows, type-ahead), clearable
- MultiSelect / TagInput
  - Chips, max, select all, paste list, no duplicates
- Checkbox, RadioGroup, Switch
  - Indeterminate checkbox, descriptions, groups as `fieldset`
- Slider / RangeSlider
  - Single or range, marks, value text, keyboard
- DatePicker / DateRangePicker / TimePicker
  - Typed input + calendar, min / max, disabled dates, locale formats, keyboard grid
- FileUpload
  - Drag & drop, type / size checks, preview, progress, retry (see the file upload components)
- OtpInput
  - N boxes, paste, auto-advance, auto-submit, numeric keyboard

## Form structure

- Label
  - Required marker, optional marker
- Field
  - Label + control + description + error, ids wired for `aria-describedby` / `aria-invalid`
- FormMessage
  - Error / warning / success / hint styles, live region option
- ErrorSummary
  - List of errors with links to fields, focused on submit
- Fieldset
  - Legend for groups (radios, checkboxes, address)
- FormActions
  - Submit / cancel row, loading state, sticky on mobile for long forms

## Overlays

- Dialog / Modal
  - Focus trap, return focus, Escape, scroll lock, sizes, full screen on phones
- AlertDialog / ConfirmDialog
  - Danger tone, async confirm with loading, focus on the safe action
- Sheet / Drawer
  - Side panel (left / right / bottom), used for the mobile sidebar and quick edits
- Popover
  - Anchored panel, flips near edges, closes on outside click / Escape
- Tooltip
  - Hover and focus, delay, Escape, hoverable, only for hints
- DropdownMenu / ContextMenu
  - Menu roles, arrows, type-ahead, separators, danger items, sub-menus
- CommandPalette
  - Ctrl/⌘+K, fuzzy search over pages and actions, recent items

## Navigation

- Sidebar
  - Groups, nested items, icons, badges, active state, collapse to icons, mobile drawer, saved state
- Navbar
  - Logo, breadcrumbs, search, actions, user menu, notifications
- Breadcrumbs
  - From route data, truncate the middle on phones
- Tabs
  - Arrow keys, URL-synced (optional), scrollable on phones
- Pagination
  - Page numbers with ellipsis, page size, "Showing 1–20 of 340"
- Stepper
  - Done / current / upcoming, vertical / horizontal / compact (phone)
- SkipLink
  - "Skip to content", first focusable element

## Data display

- Table / DataTable
  - Sort, filter, search, pagination (client / server), row selection, bulk actions, column visibility / order / resize, sticky header, density, loading skeleton rows, empty and error states, cards on phones, export
- Card
  - Header, body, footer, actions, clickable / selectable
- Badge / StatusBadge
  - Colors and variants; status → color mapping in one place
- Avatar / AvatarGroup
  - Image, initials fallback, status dot, "+3" overflow
- Tag / Chip
  - Removable, clickable, colors
- Stat card
  - Value, label, change vs last period, sparkline (optional)
- Timeline / activity feed
  - Who, what, when (relative time with exact time on hover)
- DescriptionList
  - Label / value pairs for detail pages
- Kbd, Code block
  - Keyboard hints; code with copy

## Feedback

- Alert
  - Info / success / warning / error, title, actions, dismiss
- Toast / Toaster
  - Stack, auto-hide (not for errors), pause on hover, action button, live region
- Spinner, Progress bar, Progress circle
  - Determinate / indeterminate, labels
- Skeleton
  - Text, rect, circle; matches the final layout
- EmptyState
  - Icon, title, description, primary action; first-run vs no results
- ErrorState
  - Message, Retry, reference id; 403 / 404 variants
- Banner
  - Offline, maintenance, trial ending, impersonation

## Layout

- PageContainer, PageHeader, PageSection
  - Consistent width, padding, title, description, actions on every page
- Stack, Grid
  - Spacing and responsive columns without one-off classes
- Accordion / Collapsible
  - Single or multiple open, keyboard, `aria-expanded`
- ScrollArea
  - Thin themed scrollbar, keyboard scrollable
- Divider
  - Horizontal / vertical, with label

## Utility

- Portal
  - Overlays outside overflow / z-index traps
- VisuallyHidden
  - Screen-reader-only text
- ErrorBoundary
  - App / page / widget levels with reset
- ThemeToggle
  - Light / dark / system, no flash on load
- DateTime / RelativeTime
  - User's locale and time zone, `<time datetime>`

## Build order

- First: Button, Input, Field, Label, FormMessage, Card, Badge, Spinner, Alert
- Then: Select, Checkbox, RadioGroup, Switch, Textarea, Dialog, DropdownMenu, Tooltip, Toast
- Then: Tabs, Pagination, Breadcrumbs, Sidebar, Navbar, EmptyState, ErrorState, Skeleton
- Then: DataTable, DatePicker, FileUpload, Combobox, CommandPalette, Stepper
- Last: anything product-specific (built on top, inside features)

## Related

- [Design tokens & theming](/roadmap/design-tokens) – the tokens components use
- [Hooks](/roadmap/hooks) – behavior shared by components
- [Component patterns & a11y widgets](/roadmap/component-patterns) – phase 4
