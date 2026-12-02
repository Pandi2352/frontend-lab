# Data fetching & APIs

Reliable data with caching, errors and loading done right.

## API layer
- One fetch client
  - Base URL, JSON, timeouts, AbortController
- Errors
  - Typed: network, 4xx, 5xx, validation; user-friendly messages
- Auth
  - Cookies or auth header, 401 -> refresh -> retry once
- Response validation
  - Zod at the boundary, map to UI models

## TanStack Query
- Caching
  - Query keys, staleTime vs gcTime
  - Refetch on focus / reconnect
- Mutations
  - Invalidate related queries
  - Optimistic updates with rollback
- Lists
  - Pagination and infinite queries
- Speed
  - Prefetch on hover or route load
- Composition
  - Dependent and parallel queries, Suspense mode
- UI
  - Loading and error states per query, devtools

## Real-time
- WebSockets
  - Reconnect with backoff, heartbeats
- Server-Sent Events
  - One-way streams (notifications, AI output)
- Polling
  - Only when nothing else is possible
- Cache updates
  - Merge live events into the query cache

## Patterns
- Waterfalls
  - Find them in the Network panel, fetch in parallel or at route level
- Search
  - Debounce, cancel old requests, keep previous results
- Transfers
  - Uploads / downloads with progress
- Mocking
  - MSW for development and tests
- GraphQL
  - Queries, fragments, codegen (if your backend uses it)

## Build
- Data table on a real API
  - Server pagination, sort, filter, optimistic inline edit
- Live notifications
  - WebSocket with reconnect and an unread badge

## Related
- [API integration](/roadmap/api-integration)
- [Error handling](/roadmap/error-handling)
- [Decisions](/roadmap/decisions)
