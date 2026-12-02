# Responsive Design

Make every page work on every device: small phones, large phones, tablets, laptops, wide desktops and TVs, with touch, mouse, keyboard and zoom.

> Design mobile first: the smallest screen gets the base styles, larger screens add layout with `sm:` / `md:` / `lg:` / `xl:` / `2xl:`. Test at 320 px wide; nothing may scroll sideways.

## Devices & breakpoints

| Name | Width | Typical device | Layout |
| --- | --- | --- | --- |
| Base | 320–639 px | Phones (portrait) | One column, drawer menu, bottom-sheet dialogs, full-width buttons |
| `sm` | ≥ 640 px (40rem) | Large phones, landscape | Two columns for small cards |
| `md` | ≥ 768 px (48rem) | Tablets (portrait) | Two-column forms, sidebar can appear |
| `lg` | ≥ 1024 px (64rem) | Tablets (landscape), small laptops | Fixed sidebar, tables with more columns |
| `xl` | ≥ 1280 px (80rem) | Laptops, desktops | Side panels, "On this page" navigation |
| `2xl` | ≥ 1536 px (96rem) | Large / wide desktops | Max content width, extra columns |

- Test sizes: 320, 375, 390, 414 (phones) · 768, 820, 1024 (tablets) · 1280, 1440, 1920 (desktops) · 2560 (wide)
- Also test: landscape phones (short height), 200% and 400% browser zoom, large OS font size

## Layout

- Mobile first
  - Base classes for phones, breakpoints add columns and side-by-side layouts
- Fluid widths
  - `w-full`, `max-w-*`, `min-w-0` on flex / grid children (stops overflow from long text)
  - `grid-cols-[minmax(0,1fr)]` instead of bare `grid` so long content can't widen the column
- Max content width
  - Readable line length (about 65–75 characters for text); forms and docs at a fixed max width
- Container queries
  - `@container` for components that live in sidebars, cards and modals (they react to their box, not the window)
- Sidebar
  - Fixed on `lg+`, drawer with overlay below; collapse to icons on medium screens (optional)
- Navigation
  - Top navbar actions collapse into a "More" menu; bottom navigation for phone-first apps (optional)
- Viewport height
  - Use `dvh` / `svh` (not `vh`) so mobile browser bars don't cut content
- Safe areas
  - `env(safe-area-inset-*)` padding for notches and home indicators (installed PWAs)

## Components on small screens

- Tables
  - Horizontal scroll with a sticky first column, or switch to cards on phones
  - Hide low-priority columns; column chooser
- Forms
  - One column on phones, two on `md+`; full-width inputs and primary button
  - Right `type` / `inputMode` / `autocomplete` for the right mobile keyboard
- Dialogs
  - Full-screen or bottom sheet on phones, centered modal on larger screens
- Menus and popovers
  - Flip / shift near screen edges; long menus scroll
- Tabs
  - Scroll horizontally or become a select on phones
- Steppers / wizards
  - "Step 3 of 9" with a progress bar on phones, full step list on desktop
- Cards and grids
  - 1 → 2 → 3 → 4 columns with `sm` / `lg` / `xl`
- Images and media
  - `max-w-full h-auto`, `srcset` / `sizes`, `aspect-ratio` to avoid layout shift
- Long text
  - `break-words` / `truncate` / `line-clamp`, middle-truncate file names, tooltips with the full value

## Touch & input

- Touch targets at least 44×44 px on touch screens (WCAG minimum 24×24)
- No hover-only actions: everything reachable by tap and keyboard (`pointer-coarse:` / `hover:` variants)
- Enough spacing between tappable items
- Gestures (swipe, drag) always have a button alternative
- Don't disable zoom (`user-scalable=no` is an accessibility failure)
- Prevent iOS input zoom: inputs at least 16 px font size

## Typography & spacing

- `rem` units so the user's font size setting works
- Scale headings down on phones (`text-xl md:text-2xl`)
- Spacing scale that grows with the screen (`px-4 md:px-6 xl:px-8`)
- Line length limits for paragraphs

## Performance on mobile

- Test on a mid-range phone with network throttling (Slow 4G)
- Lazy-load below-the-fold images and heavy widgets
- Smaller images for small screens (`srcset`)
- Avoid large layout shifts while loading (reserve space, skeletons)

## Accessibility across devices

- Reflow: content works at 320 px CSS width / 400% zoom without two-way scrolling
- Orientation: works in portrait and landscape (don't lock it)
- Text spacing: layout survives larger line height and letter spacing
- Focus is visible and not hidden behind sticky headers (`scroll-mt-*`)
- Screen readers: VoiceOver (iOS), TalkBack (Android)

## Testing

- DevTools device toolbar for every breakpoint, plus real devices (one iPhone, one Android, one tablet)
- Browsers: Chrome, Safari (iOS and macOS), Firefox, Edge, Samsung Internet
- Look for: horizontal scroll, cut-off text, overlapping elements, tiny tap targets, hidden actions, fixed elements covering content
- Automated: a dev-only overflow warning, visual screenshots at key widths (Playwright)

## Checklist

- No horizontal scroll at 320 px on any page
- Navigation usable on phone (drawer), tablet and desktop
- Tables, forms, dialogs, tabs and steppers have a phone layout
- Touch targets ≥ 44 px on touch screens, no hover-only features
- Works at 200% zoom and with a large system font
- Images sized, no layout shift
- Tested on real iOS and Android devices

## Related

- [Design tokens & theming](/roadmap/design-tokens) – breakpoints and spacing tokens
- [UI components](/roadmap/ui-components) – phone layouts per component
- [Accessibility](/roadmap/accessibility) – phase 12: reflow and zoom
