# CSS, Tailwind & Responsive Design

Questions 86–97. Layout, the cascade, stacking, design tokens and building for every screen.

## Summary

| # | Question |
| --- | --- |
| 86 | [How do specificity and the cascade work, and what are cascade layers?](#86-how-do-specificity-and-the-cascade-work-and-what-are-cascade-layers) |
| 87 | [Flexbox vs Grid?](#87-flexbox-vs-grid) |
| 88 | [Why does `z-index: 9999` sometimes not work?](#88-why-does-z-index-9999-sometimes-not-work) |
| 89 | [What is mobile-first, and when do you use container queries?](#89-what-is-mobile-first-and-when-do-you-use-container-queries) |
| 90 | [How do you handle responsive images and avoid layout shift?](#90-how-do-you-handle-responsive-images-and-avoid-layout-shift) |
| 91 | [Utility-first CSS (Tailwind): advantages and drawbacks?](#91-utility-first-css-tailwind-advantages-and-drawbacks) |
| 92 | [How do you implement theming and dark mode?](#92-how-do-you-implement-theming-and-dark-mode) |
| 93 | [When do you use rem, em, %, vh and dvh?](#93-when-do-you-use-rem-em-vh-and-dvh) |
| 94 | [Why does `position: sticky` sometimes not work?](#94-why-does-position-sticky-sometimes-not-work) |
| 95 | [CSS animations vs JavaScript animations — performance?](#95-css-animations-vs-javascript-animations-performance) |
| 96 | [Which modern CSS features change how you build components?](#96-which-modern-css-features-change-how-you-build-components) |
| 97 | [What does the runtime cost of CSS-in-JS mean?](#97-what-does-the-runtime-cost-of-css-in-js-mean) |

## Questions

### 86. How do specificity and the cascade work, and what are cascade layers?

When rules conflict, the browser compares origin / importance, then cascade **layer** order, then specificity (inline > id > class / attribute / pseudo-class > element), then source order. `@layer` lets you order whole groups (reset, base, components, utilities) so a later layer wins regardless of specificity.

- Avoid `!important` and id selectors in components; Tailwind v4 uses layers so utilities override base styles cleanly

### 87. Flexbox vs Grid?

Flexbox is one-dimensional: items in a row or column, sizes from content (toolbars, nav, centering). Grid is two-dimensional: rows and columns defined by the container (page layouts, card grids, forms, dashboards).

- `min-w-0` on flex / grid children stops long content from overflowing
- `grid-cols-[minmax(0,1fr)]` instead of a bare `1fr` when content can be wide

### 88. Why does `z-index: 9999` sometimes not work?

`z-index` only competes inside the same **stacking context**. `transform`, `opacity < 1`, `filter`, `position: fixed / sticky`, `isolation: isolate` and others create a new context; a child can never escape above elements outside its parent's context.

- Fix: render overlays in a portal or the top layer (`<dialog>`, popover), and keep a small z-index scale

### 89. What is mobile-first, and when do you use container queries?

Mobile-first writes base styles for the smallest screen and adds `min-width` breakpoints (`sm: md: lg:`) for larger ones. Container queries (`@container`) make a component respond to the size of its own container — a card in a sidebar vs in the main area — instead of the window.

- Test at 320 px for overflow; at 200% zoom for reflow

### 90. How do you handle responsive images and avoid layout shift?

Serve the right size and format (`srcset`, `sizes`, `<picture>` with AVIF / WebP), lazy-load below-the-fold images (`loading="lazy"`), and **always reserve space** with `width` / `height` or `aspect-ratio` so content doesn't jump (CLS). Preload the LCP image with `fetchpriority="high"`; never lazy-load it.

### 91. Utility-first CSS (Tailwind): advantages and drawbacks?

Advantages: design tokens enforced by the scale, no naming, no dead CSS, styles co-located with markup, tiny output. Drawbacks: long class lists, harder to read for newcomers, conflicting classes when merging (use `tailwind-merge`).

- Keep it maintainable with components, variant maps, `cn()`, and Prettier class sorting

### 92. How do you implement theming and dark mode?

Define semantic tokens as CSS variables (`--color-surface`, `--color-primary`), switch their values with an attribute on `<html>` (`data-theme="dark"`), and use only the tokens in components. Respect `prefers-color-scheme` for "system", save the choice, and apply it with an inline script before first paint to avoid a flash.

- Check contrast in every theme; set `color-scheme` so native controls match

### 93. When do you use rem, em, %, vh and dvh?

`rem` for font sizes and spacing (respects the user's font size), `em` for things that scale with the component's own text (icon size in a button), `%` relative to the parent, `vh` = viewport height but on mobile it ignores browser bars; `dvh` / `svh` / `lvh` handle them correctly.

- Full-height mobile layouts: `min-h-dvh`; avoid `100vh` cut-offs

### 94. Why does `position: sticky` sometimes not work?

Sticky needs a threshold (`top: 0`), and it sticks only within its scroll container and its parent's box. It breaks when an ancestor has `overflow: hidden / auto` (that ancestor becomes the scroll container), when the parent is no taller than the element, or in table / flex layouts where the parent shrinks.

### 95. CSS animations vs JavaScript animations — performance?

Animate `transform` and `opacity` so the compositor can run them off the main thread; CSS transitions / animations and the Web Animations API do this well. JavaScript animations are fine for complex sequences but use `requestAnimationFrame` and avoid layout properties. Always respect `prefers-reduced-motion`.

### 96. Which modern CSS features change how you build components?

`:has()` (parent / state selection), container queries, `@layer`, `subgrid`, logical properties (`margin-inline`, RTL-ready), `clamp()` for fluid type, native nesting, `@starting-style` and `transition-behavior` for animating `display` / dialogs, the popover API and anchor positioning, `color-mix()` and relative colors for theming.

### 97. What does the runtime cost of CSS-in-JS mean?

Runtime libraries (styled-components, Emotion) generate and inject styles in JavaScript while rendering: more JS to download, work on every render, and problems with streaming / server components. Zero-runtime options (Tailwind, CSS Modules, vanilla-extract, Linaria) produce static CSS at build time.

## Related

- [Responsive design](/roadmap/responsive-design)
- [Design tokens & theming](/roadmap/design-tokens)
