# Design Tokens & Theming

One set of named values (colors, type, spacing, radius, shadows) that every component uses, so a whole app can be rebranded or switched to dark mode without touching components.

> Components use semantic tokens (`bg-primary`, `text-muted`), never raw palette colors (`bg-indigo-600`) or hex values. Only the theme files know the real colors.

## Token layers

| Layer | Example | Who uses it |
| --- | --- | --- |
| Primitive (palette) | `--blue-600: #2563eb` | Only theme files |
| Semantic | `--color-primary`, `--color-surface`, `--color-border`, `--color-text-muted` | Components |
| Component (optional) | `--sidebar-bg`, `--button-radius` | One component family |

## Semantic color tokens

| Token | Purpose |
| --- | --- |
| `background` / `foreground` | Page background and main text |
| `surface` / `surface-foreground` | Cards, panels, popovers |
| `muted` / `muted-foreground` | Subtle backgrounds, secondary text |
| `border` / `input` | Borders and form control borders |
| `ring` | Focus ring (visible in every theme) |
| `primary` / `primary-foreground` | Main actions, links, active states |
| `secondary` / `secondary-foreground` | Secondary actions |
| `accent` / `accent-foreground` | Hover / selected backgrounds |
| `success` / `warning` / `danger` / `info` (+ `-foreground`) | Status colors |
| `sidebar-*`, `navbar-*` | Shell areas that may differ from the page |

- Every background token has a matching `-foreground` that passes contrast on it
- Status colors are never the only signal (add text or icons)

## Other tokens

- Typography
  - Font families (sans, mono), sizes (xs–4xl), weights, line heights
  - System font stack by default; self-hosted fonts if needed (no third-party request)
- Spacing
  - Tailwind's 4 px scale; page padding and section gap tokens for layout consistency
- Radius
  - `--radius-sm / md / lg / full`; one "radius" setting can scale them all
- Shadows / elevation
  - Few levels: none, card, popover, modal (or borders only for a flat style)
- Z-index scale
  - base, dropdown, sticky, overlay, modal, popover, toast, tooltip
- Motion
  - Durations (fast / normal / slow), easing; all disabled for reduced motion
- Breakpoints
  - Same values as Tailwind, mirrored in a constant for JS

## Tailwind v4 setup

- Tokens in CSS with `@theme` (they become utilities: `bg-primary`, `rounded-lg`)
- Theme values as CSS variables, switched by attributes on `<html>`
  - `data-mode="light | dark"`, `data-preset="blue | violet | …"`, `data-radius`, `data-density`
- Dark mode variant bound to the attribute (`@custom-variant dark`), so the user's choice wins over the OS
- File split
  - `tokens.css` (@theme), `themes.css` (preset × mode values), `appearance.css` (radius, density), `base.css`

## Theme runtime

- Modes: light, dark, system (follows `prefers-color-scheme` live)
- Presets: brand color sets, each with light and dark values
- Appearance options: radius, density (compact / comfortable), sidebar style
- Saved in localStorage (versioned key), applied before first paint by a tiny inline script (no flash)
- `color-scheme` set so native controls and scrollbars match
- Theme provider + `useTheme()` hook; settings page and a quick toggle in the navbar

## Adding a preset

- Pick the brand color, generate light and dark values for every semantic token
- Check contrast: text 4.5:1, UI parts and focus ring 3:1 in both modes
- Check every component on the kitchen-sink page in light and dark
- Add it to the theme options list; nothing else changes

## Rules

- No raw colors outside theme files (enforced by a lint / architecture check)
- No one-off sizes: use the scale; add a token if a value repeats
- Same token for the same meaning everywhere (`danger` for destructive, always)
- Icons and illustrations use `currentColor` so they follow the theme
- Images / logos have dark-mode variants when needed

## Related

- [UI components](/roadmap/ui-components) – everything that uses the tokens
- [Tailwind & design system](/roadmap/tailwind-design-system) – phase 3
- [Accessibility](/roadmap/accessibility) – contrast and focus rules
- [Responsive design](/roadmap/responsive-design) – breakpoints
