# State & Data Fetching

Questions 55–68. Where state lives, server state, caching, optimistic updates, real-time and forms.

## Summary

| # | Question |
| --- | --- |
| 55 | [What kinds of state are there and where does each belong?](#55-what-kinds-of-state-are-there-and-where-does-each-belong) |
| 56 | [Why use a query library instead of `useEffect` + `useState` for fetching?](#56-why-use-a-query-library-instead-of-useeffect-usestate-for-fetching) |
| 57 | [What is stale-while-revalidate, and `staleTime` vs cache time?](#57-what-is-stale-while-revalidate-and-staletime-vs-cache-time) |
| 58 | [How do you implement an optimistic update safely?](#58-how-do-you-implement-an-optimistic-update-safely) |
| 59 | [How do you avoid race conditions in data fetching?](#59-how-do-you-avoid-race-conditions-in-data-fetching) |
| 60 | [Pagination vs infinite scroll — when and how?](#60-pagination-vs-infinite-scroll-when-and-how) |
| 61 | [Why put state in the URL?](#61-why-put-state-in-the-url) |
| 62 | [Redux vs Zustand vs Context — how do you choose?](#62-redux-vs-zustand-vs-context-how-do-you-choose) |
| 63 | [How do you build real-time features?](#63-how-do-you-build-real-time-features) |
| 64 | [How do you handle large, complex forms?](#64-how-do-you-handle-large-complex-forms) |
| 65 | [REST vs GraphQL vs tRPC for a frontend?](#65-rest-vs-graphql-vs-trpc-for-a-frontend) |
| 66 | [Why and how do you normalize client state?](#66-why-and-how-do-you-normalize-client-state) |
| 67 | [How do you build an offline-first feature?](#67-how-do-you-build-an-offline-first-feature) |
| 68 | [How do you upload large files reliably?](#68-how-do-you-upload-large-files-reliably) |

## Questions

### 55. What kinds of state are there and where does each belong?

- **UI state** (open, hovered, selected tab): local `useState`
- **Server state** (data from the API): a query cache (TanStack Query / RTK Query / router loaders), not a global store
- **URL state** (filters, page, search, tab): search params, so links are shareable and Back works
- **Form state**: the form library
- **Shared client state** (cart, theme, preferences): Context or a small store

Mixing them (copying API data into Redux, filters only in `useState`) is the root of most state bugs.

### 56. Why use a query library instead of `useEffect` + `useState` for fetching?

Server data is a cache of something you don't own. A query library handles what effects make you rebuild by hand: caching and sharing between components, deduping requests, background refresh, retries, stale data, pagination, invalidation after mutations, cancellation and race conditions, loading / error states, devtools.

- Effects-based fetching typically has waterfalls, flicker and race bugs

### 57. What is stale-while-revalidate, and `staleTime` vs cache time?

Show cached (possibly stale) data immediately, refetch in the background, swap in fresh data. `staleTime`: how long data is considered fresh (no refetch). Cache / `gcTime`: how long unused data stays in memory.

- Reference data (countries) → long staleTime; live dashboards → short
- Refetch on window focus / reconnect keeps tabs up to date

### 58. How do you implement an optimistic update safely?

Update the cache immediately as if the server succeeded, keep the previous value, send the request, roll back and show an error if it fails, and refetch / invalidate afterward to sync with the truth.

- Cancel in-flight queries for that key first so they don't overwrite the optimistic value
- Good for toggles, renames, reorders, likes; avoid for payments or irreversible actions
- Offer Undo for destructive actions instead of confirmation dialogs where possible

### 59. How do you avoid race conditions in data fetching?

A slower old request can resolve after a newer one and overwrite the UI. Solutions: abort the old request with `AbortController` when inputs change, ignore results from stale requests (flag / request id), or let the query library key requests by parameters.

- Debounce search input; show results only for the latest query
- On the server side, idempotency keys protect against double submits

### 60. Pagination vs infinite scroll — when and how?

Pagination: tables, admin tools, anything where users jump, compare or share a page (page in the URL). Infinite scroll / "Load more": feeds and browsing.

- Offset pagination is simple but drifts when data changes; cursor pagination is stable and faster for big tables
- Infinite scroll: keep a "Load more" button for keyboard and footer access, restore scroll position on Back, virtualize long lists

### 61. Why put state in the URL?

Filters, sort, page, search and selected tab in search params make views shareable and bookmarkable, survive reloads, and make Back / Forward work as users expect.

- Use `replace` for typing-heavy params, `push` for real navigation steps
- Validate and default params (users can type anything); reset page to 1 when filters change
- Keep secrets and large data out of URLs

### 62. Redux vs Zustand vs Context — how do you choose?

- **Context**: rarely changing values; no selectors, so frequent updates re-render all consumers
- **Zustand**: small API, selectors, no providers; good default for shared client state
- **Redux Toolkit**: strict patterns, middleware, time-travel devtools; good for large teams with complex client-side workflows

Before any of them: move server data to a query cache and filters to the URL; often little global state remains.

### 63. How do you build real-time features?

WebSockets for two-way, high-frequency updates (chat, collaboration); Server-Sent Events for one-way streams (notifications, progress, AI tokens); polling when infrastructure allows nothing else.

- Reconnect with exponential backoff + jitter; heartbeats to detect dead connections
- Merge events into the query cache or invalidate keys; handle out-of-order and duplicate events
- Show connection status; resync missed data after reconnect

### 64. How do you handle large, complex forms?

Use a form library with uncontrolled inputs (React Hook Form) and schema validation (Zod) shared with the backend.

- Validation timing: on blur first, then live; error summary on submit and focus the first error
- Dependent fields, field arrays, multi-step with per-step validation, async validation with debounce / abort
- Map server errors to fields; prevent double submit; autosave drafts; warn on unsaved changes
- Accessibility: labels, `aria-describedby`, `aria-invalid`, announced errors

### 65. REST vs GraphQL vs tRPC for a frontend?

REST + OpenAPI: simple HTTP caching, generated types, works everywhere. GraphQL: clients ask for exactly the fields they need, one endpoint, great for many clients and nested data; needs schema governance and normalized client caching. tRPC: end-to-end TypeScript types when frontend and backend share a codebase; not for public APIs.

### 66. Why and how do you normalize client state?

Storing entities by id (`users: { byId, allIds }`) instead of nested copies means one update fixes every place the entity appears, lookups are O(1), and lists don't duplicate data. Query libraries cache per query; for heavily shared entities, update related queries or normalize (RTK entity adapter, Apollo cache).

### 67. How do you build an offline-first feature?

Cache the app shell (service worker) and data (IndexedDB); write changes locally first with a pending-sync queue; sync when online with retries and conflict handling (last-write-wins, merge, or ask the user); show online / syncing / failed states; protect against data loss on logout or storage eviction.

### 68. How do you upload large files reliably?

Validate type and size before uploading, upload directly to storage with a signed URL, use chunked / resumable uploads for big files (pause, resume, retry per chunk), show progress, allow cancel, compress images client-side, run server-side scanning, and block form submission until uploads finish.

## Related

- [State management](/roadmap/state-management) – phase 6
- [API integration](/roadmap/api-integration)
