# Performance

Fast to load, fast to respond, measured – not guessed.

## Measure
- Core Web Vitals
  - LCP (loading), INP (responsiveness), CLS (visual stability)
  - Field data vs lab data
- Lab tools
  - Lighthouse, WebPageTest, Performance panel
- React tools
  - React Profiler: what rendered and why
- Real users
  - web-vitals library sending data to analytics
- Budgets
  - Bundle size and Lighthouse limits checked in CI

## Loading
- Bundle analysis
  - Rollup visualizer, remove or replace heavy dependencies
- Code splitting
  - Per route, plus lazy heavy widgets (editors, charts, maps)
- Build output
  - Tree shaking, modern targets, compression (brotli)
- Images
  - Right size, AVIF / WebP, srcset, lazy loading
  - width / height set to avoid layout shift
- Fonts
  - Subset, preload, font-display, fallback metrics
- Prefetching
  - Next route code and data on hover / idle

## Runtime
- Renders
  - Right state placement, React Compiler, memo only when measured
- Long lists
  - Virtualize lists and tables
- Input-heavy work
  - Debounce / throttle, useTransition / useDeferredValue
- Heavy computation
  - Move to Web Workers
- Animations
  - Only transform / opacity, respect reduced motion

## Memory
- Cleanup
  - Listeners, timers, observers, object URLs, subscriptions
- Leak hunting
  - Heap snapshots, detached DOM nodes

## Build
- Speed up a slow page
  - Measure before, fix, measure after; write down the numbers

## Related
- [Deployment & hosting](/roadmap/deployment)
- [Responsive design](/roadmap/responsive-design)
- [API integration](/roadmap/api-integration)
