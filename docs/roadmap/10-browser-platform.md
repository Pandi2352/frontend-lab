# Browser & web platform

What the browser does with your app, and the APIs it gives you.

## How browsers work
- Event loop
  - Tasks, microtasks (promises), rendering step, requestAnimationFrame
- Rendering pipeline
  - Parse -> style -> layout -> paint -> composite
- Layout thrashing
  - Reading layout after writing styles forces reflow; batch reads and writes
- Threads
  - Main thread vs compositor, long tasks block input
- Script loading
  - defer, async, type="module", preload / modulepreload

## Networking
- HTTP
  - HTTP/2 and HTTP/3 multiplexing
  - Cache-Control, ETag, immutable hashed files
- CORS
  - Preflight requests, credentials, cookies across sites
- Service workers
  - Cache strategies (cache-first, network-first, stale-while-revalidate)
  - Offline support and the update lifecycle
- Resource hints
  - preconnect, dns-prefetch, prefetch

## Storage
- Options
  - Cookies, localStorage, sessionStorage, IndexedDB, Cache API
  - What each is for and what it can hold
- Limits
  - Quotas, eviction, persistent storage permission

## Useful APIs
- Observers
  - IntersectionObserver (lazy load, infinite scroll)
  - ResizeObserver (responsive components), MutationObserver
- Navigation
  - History API, navigation events
- Files
  - File / Blob / FileReader, drag and drop, clipboard, File System Access
- Background work
  - Web Workers (comlink), OffscreenCanvas
- App state
  - Page Visibility, online / offline, BroadcastChannel
- Device
  - Notifications, Geolocation, Permissions API
- Formatting
  - Intl: dates, numbers, plurals, relative time, lists
- Motion
  - View Transitions API, Web Animations API

## DevTools
- Network
  - Throttling, waterfall, cache status, coverage
- Performance
  - Recording, long tasks, flame charts, memory snapshots
- Application
  - Storage, cookies, service workers, manifest
- Rendering
  - Paint flashing, layout shift regions

## Build
- Offline-first notes app
  - IndexedDB + service worker + background sync
- Image editor
  - Heavy filters in a Web Worker, UI stays responsive

## Related
- [Hooks](/roadmap/hooks)
- [Security checklist](/roadmap/security-checklist)
- [Deployment & hosting](/roadmap/deployment)
