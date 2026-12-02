# Tailwind & design system

A consistent, themeable UI without writing custom CSS.

## Tailwind v4
- CSS-first config
  - `@theme` tokens: colors, fonts, radius, spacing, breakpoints
- Variants
  - hover, focus-visible, disabled, aria-*, data-*
  - group-* / peer-* / has-* for parent and sibling states
- Responsive design
  - Mobile first breakpoints
  - Container queries (`@container`) for reusable components
- Escape hatches
  - Arbitrary values only when no token fits
- User preferences
  - motion-safe / motion-reduce, print, forced-colors
- Element modifiers
  - file:, placeholder:, selection:, marker:

## Class management
- cn()
  - clsx for conditions + tailwind-merge for conflicts
- Variant maps
  - Objects (or cva) for size / tone / variant props
- Reuse
  - Shared class strings and components, avoid @apply everywhere
- Formatting
  - Prettier Tailwind plugin to sort classes

## Design tokens
- Semantic tokens
  - primary, danger, surface, border, text-muted instead of raw colors
- Themes
  - Light / dark with CSS variables
  - System preference + toggle, no flash on load
- Brand theming
  - Swap token values, not component code
- Scales
  - Type, spacing, radius, elevation (borders vs shadows)

## Design system
- Layers
  - Primitive -> component -> pattern -> page
- Consistent states
  - Hover, focus, active, disabled, loading, error on every control
- Icons
  - One icon set, fixed sizes, aria-hidden when decorative
- Layout primitives
  - Stack, Cluster, Grid, Container
- Documentation
  - Props, states, do / don't for every component
  - Storybook or a docs app like this lab

## Build
- Theme switcher
  - Light / dark / system using tokens only
- Rebuild core components from tokens
  - Button, Input, Card, Badge

## Related
- [Design tokens & theming](/roadmap/design-tokens)
- [UI components](/roadmap/ui-components)
- [Responsive design](/roadmap/responsive-design)
