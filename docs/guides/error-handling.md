# Error Handling

How a production frontend catches, shows, reports and recovers from errors. The goal: users always know what happened and what to do next; developers always find out.

> Rule of thumb: every request can fail, every page can fail, every user action can fail. Plan the message and the way out for each.

## Kinds of errors

| Kind | Example | Shown as |
| --- | --- | --- |
| Validation (client) | Empty required field, wrong email | Message under the field, error summary on submit |
| Validation (server, 400 / 422) | Email already taken | Mapped onto the same fields |
| Not signed in (401) | Token expired, refresh failed | Redirect to login with `returnTo`, one "Session expired" message |
| Forbidden (403) | No permission | 403 page or a "no permission" state inside the page |
| Not found (404) | Deleted record, wrong URL | 404 page or "This item no longer exists" |
| Conflict (409) | Someone else edited the record | "Changed by someone else – Reload / Overwrite" |
| Rate limited (429) | Too many tries | "Try again in N seconds" (`Retry-After`) |
| Server (500 / 502 / 503) | Bug or outage | Friendly message + Retry + reference id; maintenance page for 503 |
| Network | Offline, DNS, CORS | Offline banner, retry when back online |
| Timeout | Slow server | "Taking too long – Retry" |
| Aborted | User left the page | Nothing (silent) |
| Render error | Bug in a component | Error boundary fallback for that area |
| Chunk load | New deploy, old tab | Reload once, or "New version available" |
| Unexpected | Anything else | Generic message + reference, reported automatically |

## API layer

- One API client, the only place that calls `fetch`
  - Base URL, JSON, timeout with AbortController, request id header (`X-Request-Id`)
- Turn every failure into one typed `ApiError`
  - `status`, `code` (stable, from the backend), `message`, `fieldErrors`, `requestId`, `retryAfter`
  - Helpers: `isUnauthorized`, `isForbidden`, `isNotFound`, `isValidation`, `isNetwork`, `isTimeout`, `isAborted`
- 401 handling
  - One shared refresh for all failing requests, retry each once, then sign out with `returnTo`
- Retries
  - Only for safe cases: GET, network errors, 502 / 503 / 504, with backoff
  - Never retry 4xx (except 408 / 429 after the wait)
- Validate response data (Zod) so a changed API fails loudly in one place, not deep in the UI

## Showing errors in the UI

- Field errors
  - Under the field, linked with `aria-describedby`, shown after blur or submit, cleared live while fixing
  - Server field errors mapped onto the same fields
- Form errors
  - Error summary at the top on submit, focus moves to it or the first invalid field
  - Errors not tied to a field in an inline alert above the actions
- Page load errors
  - Error state in the page body: what failed, Retry, reference id for 5xx
  - Keep the layout (sidebar / navbar) working
- Action errors (save, delete)
  - Toast for background actions; inline message for the current form
  - Keep the user's input; never clear a form on error
- Partial errors
  - One widget failing shows its own error; the rest of the page works
- Empty vs error
  - "No results" is not an error; "Couldn't load" is. Different messages and actions
- Messages
  - Plain language: what happened, why (if known), what to do
  - No stack traces, raw server messages or error codes alone
  - Reference id for support on server errors

## Error boundaries

- App level
  - Catches anything; full-page fallback with Reload and Go home
- Route level (`errorElement`)
  - 404, chunk-load (reload once), other errors with Try again
  - Resets when the user navigates away
- Widget level
  - Charts, editors, third-party widgets: one failure doesn't take down the page
- Remember what boundaries don't catch
  - Event handlers, async code, timers: handle with try / catch and show a message

## Global handlers

- `window.onerror` and `unhandledrejection`
  - Report unexpected errors; ignore aborts and known 4xx
- `vite:preloadError` / dynamic import failures
  - Reload once (guard in sessionStorage so it never loops)
- Online / offline events
  - Offline banner; pause autosave and polling; resume when online

## Reporting & monitoring

- Error tracker (Sentry or similar)
  - Source maps uploaded on build (not public), release version, environment
  - User id but no personal data; scrub tokens, passwords, emails from payloads
- Don't report noise
  - Aborts, offline, 401 / 403 / 404 / 422, browser extension errors
- Deduplicate repeated errors; sample in high-traffic apps
- Request id on both sides so frontend and backend logs can be joined
- Alerts on new errors and error-rate spikes after a deploy

## Recovery patterns

- Retry button on every failed load
- Optimistic update with rollback and a message on failure
- Autosave drafts so a failed submit never loses work
- Unsaved-changes warning before leaving
- Idempotency keys for payments / creates so a retried request doesn't duplicate
- Conflict handling (409): show both versions or reload with the user's changes kept

## Checklist

- Every request has loading, success, empty and error UI
- Every page has an error state and a route error element
- 401, 403, 404, 429, 5xx, offline and timeout each have a defined message and action
- Forms keep input on error and map server field errors
- Errors are announced to screen readers (`role="alert"` for errors, `role="status"` for info)
- Unexpected errors reach the error tracker with a release and request id
- No stack traces or secrets ever shown to users

## Related

- [API integration](/roadmap/api-integration) – the API client and ApiError
- [Pages](/roadmap/pages) – error and status pages
- [Production readiness](/roadmap/production-readiness) – phase 15
