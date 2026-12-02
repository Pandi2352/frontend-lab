# Browser & Web Platform

Questions 69–85. What happens between typing a URL and a usable page, rendering, storage, caching and browser APIs.

## Summary

| # | Question |
| --- | --- |
| 69 | [What happens when you type a URL and press Enter?](#69-what-happens-when-you-type-a-url-and-press-enter) |
| 70 | [What is the critical rendering path and how do you optimize it?](#70-what-is-the-critical-rendering-path-and-how-do-you-optimize-it) |
| 71 | [Reflow vs repaint vs composite?](#71-reflow-vs-repaint-vs-composite) |
| 72 | [`defer` vs `async` vs module scripts?](#72-defer-vs-async-vs-module-scripts) |
| 73 | [Explain event propagation and delegation.](#73-explain-event-propagation-and-delegation) |
| 74 | [Cookies vs localStorage vs sessionStorage vs IndexedDB?](#74-cookies-vs-localstorage-vs-sessionstorage-vs-indexeddb) |
| 75 | [How does HTTP caching work for a SPA?](#75-how-does-http-caching-work-for-a-spa) |
| 76 | [What can a service worker do, and what are the risks?](#76-what-can-a-service-worker-do-and-what-are-the-risks) |
| 77 | [What is CORS and what does it protect?](#77-what-is-cors-and-what-does-it-protect) |
| 78 | [When would you use a Web Worker?](#78-when-would-you-use-a-web-worker) |
| 79 | [What are IntersectionObserver and ResizeObserver for?](#79-what-are-intersectionobserver-and-resizeobserver-for) |
| 80 | [How do memory leaks happen in single-page apps and how do you find them?](#80-how-do-memory-leaks-happen-in-single-page-apps-and-how-do-you-find-them) |
| 81 | [What are Core Web Vitals and how do you improve each?](#81-what-are-core-web-vitals-and-how-do-you-improve-each) |
| 82 | [HTTP/1.1 vs HTTP/2 vs HTTP/3 — what changes for frontend?](#82-http1-1-vs-http2-vs-http3-what-changes-for-frontend) |
| 83 | [How do `requestAnimationFrame` and `requestIdleCallback` differ?](#83-how-do-requestanimationframe-and-requestidlecallback-differ) |
| 84 | [How does client-side routing work under the hood?](#84-how-does-client-side-routing-work-under-the-hood) |
| 85 | [What are Web Components and Shadow DOM, and when would you use them?](#85-what-are-web-components-and-shadow-dom-and-when-would-you-use-them) |

## Questions

### 69. What happens when you type a URL and press Enter?

DNS lookup → TCP + TLS connection (or QUIC for HTTP/3) → HTTP request → response (possibly from cache / CDN) → HTML parsed into the DOM, CSS into the CSSOM → scripts fetched and executed (blocking unless `defer` / `async` / module) → render tree → layout → paint → composite. JavaScript then hydrates / runs the app and fetches data.

- Frontend wins: fewer round trips (preconnect, HTTP/2), smaller critical resources, server rendering or caching for HTML, avoiding request waterfalls

### 70. What is the critical rendering path and how do you optimize it?

The minimum work before first paint: HTML, render-blocking CSS and synchronous scripts. Optimize by inlining / prioritizing critical CSS, deferring non-critical JS, preloading the LCP image and main font, compressing, and avoiding long chains of dependent requests.

### 71. Reflow vs repaint vs composite?

Layout (reflow) recalculates sizes and positions — the most expensive. Paint fills pixels. Composite combines layers on the GPU. Changing `width` / `top` triggers layout; `color` triggers paint; `transform` / `opacity` only composite.

- Animate `transform` and `opacity`
- Avoid layout thrashing: don't alternate DOM reads (`offsetHeight`) and writes in a loop; batch reads then writes

### 72. `defer` vs `async` vs module scripts?

Both download in parallel without blocking parsing. `async` executes as soon as it arrives (order not guaranteed) — for independent scripts like analytics. `defer` executes after parsing, in order — for app code. `type="module"` is deferred by default.

### 73. Explain event propagation and delegation.

Events go capture (window → target), target, bubble (target → window). Delegation attaches one listener on a parent and checks `event.target`, instead of a listener per child — fewer listeners, works for added children.

- `stopPropagation` stops further propagation; `preventDefault` cancels the default action (they are different)
- React attaches listeners at the root and uses synthetic events; portals bubble through React parents

### 74. Cookies vs localStorage vs sessionStorage vs IndexedDB?

- **Cookies**: small, sent with every request; `HttpOnly` cookies can't be read by JavaScript — right place for session / refresh tokens
- **localStorage**: ~5 MB strings, synchronous, survives restarts, readable by any script (no secrets)
- **sessionStorage**: per tab, cleared when the tab closes
- **IndexedDB**: large structured data, async, offline apps
- **Cache API**: request / response pairs for service workers

### 75. How does HTTP caching work for a SPA?

`Cache-Control` decides freshness; `ETag` / `Last-Modified` let the browser revalidate cheaply (304). For a Vite / React build: hashed assets get `max-age=31536000, immutable`; `index.html` gets `no-cache` so new deploys are picked up.

- CDN caching in front; `Vary` for content negotiation
- API responses: usually short or `no-store` for private data

### 76. What can a service worker do, and what are the risks?

A script between the page and the network: offline support, caching strategies (cache-first, network-first, stale-while-revalidate), background sync, push notifications.

- Risks: serving stale app versions forever, caching private data, hard-to-debug bugs
- Version caches, skip-waiting with a "New version available – Reload" prompt, never cache authenticated API responses without care

### 77. What is CORS and what does it protect?

The browser's same-origin policy stops a page from **reading** responses from other origins. CORS headers from the server (`Access-Control-Allow-Origin`, `-Credentials`, `-Methods`) relax it. Non-simple requests send a preflight `OPTIONS` first.

- It protects users' data in the browser, not your API: tools like curl ignore it
- Credentials (cookies) need an explicit origin, never `*`
- A dev proxy avoids CORS locally by keeping one origin

### 78. When would you use a Web Worker?

For CPU-heavy work that would block the main thread: parsing large files (CSV, Excel), image processing, encryption, diffing, search indexing. Communicate with `postMessage` (or Comlink); transfer large buffers instead of copying.

- No DOM access; `OffscreenCanvas` for drawing
- For small tasks the messaging overhead isn't worth it

### 79. What are IntersectionObserver and ResizeObserver for?

`IntersectionObserver` tells you when elements enter / leave the viewport or a container, without scroll listeners: lazy loading, infinite scroll, analytics impressions, scroll-spy navigation. `ResizeObserver` reports element size changes: responsive components, charts, virtual lists.

- Both run off the main scroll path and are far cheaper than polling `getBoundingClientRect`

### 80. How do memory leaks happen in single-page apps and how do you find them?

Long-lived references keep detached objects alive: event listeners and timers not removed, subscriptions without cleanup, global caches that only grow, closures over large data, detached DOM nodes held in variables, object URLs never revoked.

- Find: DevTools Memory → heap snapshots before / after repeating an action; look for growing counts and detached nodes; Performance monitor for JS heap / listeners
- Prevent: effect cleanup, `AbortController` to remove many listeners at once, bounded caches

### 81. What are Core Web Vitals and how do you improve each?

- **LCP** (Largest Contentful Paint, ≤ 2.5 s): fast server / CDN, preload the hero image and font, no render-blocking resources, server render or cache HTML
- **INP** (Interaction to Next Paint, ≤ 200 ms): keep the main thread free, split long tasks, avoid heavy re-renders on input (transitions, memoization, virtualization)
- **CLS** (Cumulative Layout Shift, ≤ 0.1): reserve space for images, ads and embeds, avoid inserting content above existing content, use `font-display` with metric-matched fallbacks

Measure with real-user data (web-vitals / RUM), not only Lighthouse.

### 82. HTTP/1.1 vs HTTP/2 vs HTTP/3 — what changes for frontend?

HTTP/1.1 allowed ~6 connections per host, so bundling and domain sharding mattered. HTTP/2 multiplexes many requests on one connection with header compression, so many small files are fine (but still not thousands). HTTP/3 runs on QUIC (UDP), faster connection setup and no head-of-line blocking on lossy mobile networks.

### 83. How do `requestAnimationFrame` and `requestIdleCallback` differ?

`requestAnimationFrame` runs right before the next paint: use it for visual updates and measuring / animating smoothly. `requestIdleCallback` runs when the browser has spare time: use it for low-priority work (analytics, prefetching) with a timeout. Neither should host long blocking work.

### 84. How does client-side routing work under the hood?

The router intercepts link clicks, calls `history.pushState` / `replaceState` to change the URL without a reload, renders the matching route, and listens to `popstate` for Back / Forward. The server must return `index.html` for every app path (SPA fallback). Restore scroll positions and move focus on navigation.

### 85. What are Web Components and Shadow DOM, and when would you use them?

Custom elements (`customElements.define`) are framework-independent components; Shadow DOM encapsulates their markup and styles. Good for widgets shared across different frameworks or embedded in third-party pages. Trade-offs: styling from outside is harder (CSS parts / variables), SSR and form participation need extra work.

## Related

- [Browser & web platform](/roadmap/browser-platform) – phase 10
