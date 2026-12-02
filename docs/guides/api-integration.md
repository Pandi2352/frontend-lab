# API Integration

How the frontend talks to the backend: one client, typed errors, auth refresh, server state with TanStack Query, uploads, downloads and mocking.

> Components never call `fetch`. Components call hooks (`useUsersQuery`), hooks call feature API functions (`users.api.ts`), API functions call the one API client.

## Layers

| Layer | File | Job |
| --- | --- | --- |
| API client | `lib/api/client.ts` | The only `fetch`: base URL, headers, timeout, errors, auth refresh |
| Error type | `lib/api/api-error.ts` | One `ApiError` for every failure |
| Feature API | `features/users/api/users.api.ts` | Typed functions: `getUsers(params)`, `updateUser(id, data)` |
| Schemas | `features/users/schemas/` | Zod schemas for responses and forms |
| Query hooks | `features/users/hooks/` | `useUsersQuery`, `useUpdateUserMutation` |
| Query keys | `lib/query/query-keys.ts` | Key factory per feature |
| Components | pages / components | Use hooks only |

## API client

- Base URL from typed env config (`/api/v1`); dev proxy so the browser sees one origin
- JSON in / out, `Accept` header, `credentials: 'include'` for cookie auth
- Timeout with AbortController (default 30 s), plus the caller's abort signal
- `X-Request-Id` on every request (shown in error messages, joined with server logs)
- Response envelope unwrapped in one place (`{ data, meta }`)
- Pagination helper returning `{ items, page, pageSize, total }`
- Events (`onUnauthorized`, `onRequest`) for logging and auth

## Errors

- `ApiError` fields: `status`, `code`, `message`, `fieldErrors`, `requestId`, `retryAfter`
- Network, timeout and abort turned into `ApiError` too (`code: NETWORK | TIMEOUT | ABORTED`)
- Stable error `code`s from the backend, mirrored in a frontend constant
- `getErrorMessage(error)` turns any error into user text
- Field errors (422) mapped onto form fields

## Auth & refresh

- Access token in memory; refresh token in an HttpOnly cookie
- On 401: one shared refresh call; every waiting request retries once with the new token
- Refresh failed: clear the session, one "Session expired" message, go to login with `returnTo`
- Logout: call the API, clear memory and the query cache

## Validating responses

- Parse responses with Zod in the feature API function
- Types from the schema (`z.infer`), or generated from OpenAPI
- A mismatch fails in one place with a clear error, not deep in a component

## TanStack Query

- Query client defaults
  - `staleTime` per data type (lists 30 s, reference data 10 min)
  - Retry only network / 5xx errors, never 4xx
  - Refetch on window focus / reconnect
- Query keys
  - Factory: `userKeys.all`, `userKeys.list(params)`, `userKeys.detail(id)`
- Lists
  - Server pagination, sort and filters from URL params in the key
  - `placeholderData: keepPreviousData` so the table doesn't flash
- Mutations
  - Invalidate related keys on success
  - Optimistic update with rollback for instant UI (toggle, rename, reorder)
  - Disable the submit button while pending; show field errors on 422
- Prefetch
  - On link hover / route loader for detail pages
- Dependent queries with `enabled`; Suspense mode where it fits

## Uploads & downloads

- Uploads with XMLHttpRequest (fetch has no upload progress): progress, cancel, retry
- Large files: chunked or direct-to-storage with a signed URL
- Downloads: fetch as a blob with credentials, filename from `Content-Disposition`
- Never put tokens in download links

## Real-time

- WebSocket / SSE client in `lib/`, reconnect with backoff
- Events update the query cache (`setQueryData`) or invalidate keys

## Mocking & development

- MSW handlers per feature: same API in dev, tests and demos
- Scenarios: slow network, errors (401, 403, 422, 500), empty lists
- Dev page to call endpoints and see raw responses (development only)

## Checklist

- No `fetch` outside the API client (enforced by a check)
- Every endpoint has a typed function and a schema
- Every query has loading, error, empty and success UI
- Every mutation shows pending state and handles 422 / 409
- 401 refreshes once; failed refresh signs out cleanly
- Request ids visible in error messages for support

## Related

- [Auth flows](/roadmap/auth-flows) – login, refresh and logout in detail
- [Error handling](/roadmap/error-handling) – showing and reporting errors
- [Data fetching & APIs](/roadmap/data-fetching) – phase 7
- [Decisions](/roadmap/decisions) – REST vs GraphQL, Query vs Redux
