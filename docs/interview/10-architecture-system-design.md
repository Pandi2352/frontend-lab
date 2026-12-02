# Architecture & System Design

Questions 132–149. The questions that separate senior engineers: structure, trade-offs and designing frontend systems.

> In design questions, clarify requirements first (users, scale, devices, offline, real-time, SEO), then outline components, data flow, state, API contract, performance, accessibility, security, and how you'd test and ship it.

## Summary

| # | Question |
| --- | --- |
| 132 | [How do you structure a large frontend codebase?](#132-how-do-you-structure-a-large-frontend-codebase) |
| 133 | [SPA vs SSR vs SSG — how do you choose?](#133-spa-vs-ssr-vs-ssg-how-do-you-choose) |
| 134 | [How would you design a reusable component library?](#134-how-would-you-design-a-reusable-component-library) |
| 135 | [When are micro-frontends worth it?](#135-when-are-micro-frontends-worth-it) |
| 136 | [What are the benefits and costs of a monorepo?](#136-what-are-the-benefits-and-costs-of-a-monorepo) |
| 137 | [Design a news feed (like a social timeline).](#137-design-a-news-feed-like-a-social-timeline) |
| 138 | [Design an autocomplete / typeahead.](#138-design-an-autocomplete-typeahead) |
| 139 | [How do you internationalize an app?](#139-how-do-you-internationalize-an-app) |
| 140 | [How do you monitor a frontend in production?](#140-how-do-you-monitor-a-frontend-in-production) |
| 141 | [How do you keep a large app fast as it grows?](#141-how-do-you-keep-a-large-app-fast-as-it-grows) |
| 142 | [Design a chat application frontend.](#142-design-a-chat-application-frontend) |
| 143 | [Design a data table for 100,000 rows.](#143-design-a-data-table-for-100-000-rows) |
| 144 | [Design a file uploader component.](#144-design-a-file-uploader-component) |
| 145 | [Design a notifications / toast system.](#145-design-a-notifications-toast-system) |
| 146 | [How would you add theming and white-labeling to a product?](#146-how-would-you-add-theming-and-white-labeling-to-a-product) |
| 147 | [How do you migrate a legacy frontend without a big-bang rewrite?](#147-how-do-you-migrate-a-legacy-frontend-without-a-big-bang-rewrite) |
| 148 | [Design a form builder (dynamic forms from configuration).](#148-design-a-form-builder-dynamic-forms-from-configuration) |
| 149 | [How do you decide between building a component and using a library?](#149-how-do-you-decide-between-building-a-component-and-using-a-library) |

## Questions

### 132. How do you structure a large frontend codebase?

By feature (domain), not by file type: each feature owns its components, hooks, API calls, types and pages behind a public `index.ts`. Shared layers (`components/ui`, `hooks`, `lib`, `config`) contain no business logic. Enforce boundaries with lint rules (no feature-to-feature imports), keep configuration out of components, and document conventions.

### 133. SPA vs SSR vs SSG — how do you choose?

- **SPA**: apps behind login (dashboards, admin, tools); simple static hosting; weaker first paint and SEO
- **SSR / streaming**: public, personalized or SEO-critical pages; fast first content; more complex hosting and caching
- **SSG / ISR**: content that changes rarely (marketing, docs, blogs); fastest and cheapest

Many products mix them: static marketing site + SPA app, or a framework with per-route rendering.

### 134. How would you design a reusable component library?

Tokens first (colors, type, spacing), then accessible primitives (headless behavior), then styled components with a consistent API: controlled + uncontrolled, variants and sizes, `className` merging, ref forwarding, polymorphism, composition with slots. Document every state, test accessibility and visuals, version with semver and a changelog, and keep business logic out.

### 135. When are micro-frontends worth it?

When many independent teams must deploy parts of one product separately (different release cycles, legacy migration). Costs: duplicated dependencies, consistency of design and state, cross-app routing, performance and operational complexity. Most organizations are better served by a modular monolith or monorepo with clear boundaries.

### 136. What are the benefits and costs of a monorepo?

Benefits: share code (UI library, types, configs) without publishing, atomic changes across apps, one toolchain. Costs: build times (need caching: Turborepo / Nx), access boundaries, CI complexity. Use workspaces, enforce dependency rules, and build / test only affected projects.

### 137. Design a news feed (like a social timeline).

- Requirements: infinite list, rich posts (media), likes / comments, new posts arriving, mobile first
- Data: cursor-based pagination, normalized cache (posts, users), optimistic likes, "New posts" banner instead of auto-inserting (keeps scroll position)
- Rendering: virtualized list with measured heights, lazy images with reserved space, skeletons
- Real-time: SSE / WebSocket or polling for new items; dedupe by id
- Performance & a11y: prefetch next page near the end, keyboard navigation between posts, announce new posts politely; restore scroll on Back

### 138. Design an autocomplete / typeahead.

- Input debounced (~200–300 ms), minimum characters, cancel stale requests (AbortController), cache results per query, show the latest only
- Keyboard: arrows, Enter, Escape; WAI-ARIA combobox (`role="combobox"`, `aria-activedescendant`, listbox)
- States: loading, no results, error, recent searches; highlight matches
- Performance: limit results, virtualize long lists; server-side ranking; rate limiting

### 139. How do you internationalize an app?

Externalize all text into message catalogs with keys and ICU plurals / variables; format dates, numbers, currencies and relative times with `Intl` in the user's locale and time zone; support RTL with logical CSS properties (`ms-`, `me-`, `start`, `end`); allow for text expansion (German ~30% longer); lazy-load locale bundles; never concatenate translated strings.

### 140. How do you monitor a frontend in production?

Error tracking (Sentry) with source maps and release versions, scrubbed of personal data; real-user monitoring of Web Vitals by page and device; logs with request ids joined to backend traces; uptime and synthetic checks; alerts on error-rate and performance regressions after deploys; product analytics with consent.

### 141. How do you keep a large app fast as it grows?

Set budgets (bundle size, LCP / INP / CLS) and check them in CI; split code by route and lazy-load heavy widgets; avoid request waterfalls (parallel / route-level loading, prefetch); cache well (CDN, HTTP, query cache); virtualize big lists; optimize images and fonts; keep the main thread free (workers, transitions); measure with real-user data and fix the biggest regressions first.

### 142. Design a chat application frontend.

- Requirements: conversations list, messages with history, typing indicators, read receipts, attachments, offline sending
- Transport: WebSocket with reconnect / backoff and resync of missed messages by cursor; REST for history
- State: normalized messages per conversation, optimistic send with client ids (pending → sent → failed with retry), dedupe server echoes
- UI: virtualized message list anchored to the bottom, "jump to latest", load older on scroll up keeping position, unread counters
- Accessibility & performance: announce new messages politely, keyboard shortcuts, lazy media

### 143. Design a data table for 100,000 rows.

- Server-side sorting, filtering and pagination (cursor or offset) with filters in the URL
- Column definitions as config: sortable, resizable, hideable, pinned; saved per user
- Virtualized rows (and columns if very wide), sticky header and first column
- Selection across pages ("select all matching" acts on the filter, not ids), bulk actions, export generated on the server for large sets
- States: skeleton, refetch indicator, empty vs no results, error with retry; cards on phones

### 144. Design a file uploader component.

Validation (type by content, size, count, duplicates), drag-and-drop + browse + paste, previews, a queue with concurrency, progress / speed, pause / resume / cancel / retry, chunked or signed-URL uploads, server scanning status, accessible announcements, and a value model that lets forms block submission until uploads finish.

### 145. Design a notifications / toast system.

A global store with an imperative API (`toast.success`) usable anywhere, a single `<Toaster>` renderer, priorities and durations (errors persist), deduping by id, update-in-place (loading → success), actions (Undo), limits with stacking, pause on hover / focus / hidden tab, live regions for screen readers, and server notifications (bell + unread count) separate from transient toasts.

### 146. How would you add theming and white-labeling to a product?

Semantic design tokens as CSS variables, presets per brand (light + dark values), brand assets and names from configuration, no hard-coded colors in components (lint rule), contrast checked per preset, runtime switching via attributes on `<html>`, persisted user choice, and a no-flash script. Test every preset on a kitchen-sink page.

### 147. How do you migrate a legacy frontend without a big-bang rewrite?

Strangler pattern: put new and old behind one router or shell, move one route / feature at a time, share auth and design tokens, keep both deployable, measure (errors, performance, usage) after each step, and delete old code as you go. Add tests around behavior before changing it.

### 148. Design a form builder (dynamic forms from configuration).

A JSON schema / config describing fields, validation, conditional visibility and layout; a renderer that maps field types to components; validation generated from the schema (shared with the backend); versioning of form definitions; preview mode; accessibility built into every field; storing answers by field id so forms can change without breaking old data.

### 149. How do you decide between building a component and using a library?

Build when it's core to your product's experience, simple, or needs exact design control; use a library for complex, accessibility-heavy, well-solved problems (date pickers, rich text, virtualization, charts) unless constraints forbid it. Evaluate bundle size, accessibility, maintenance activity, license, API stability and how easy it is to replace.

## Related

- [Folder structure](/roadmap/folder-structure)
- [Decisions](/roadmap/decisions)
- [Production readiness](/roadmap/production-readiness) – phase 15
