# Security Checklist

Check before every launch and after big changes. Each item says what to check; the Auth & security phase explains why.

> The browser is not a safe place: anything in the bundle, storage or URL can be read. Keep secrets on the server, and validate everything on the server too.

## Summary

| Area | Key checks |
| --- | --- |
| Tokens & sessions | Access token in memory, refresh in HttpOnly cookie, rotation, logout revokes |
| XSS | No raw HTML from users / API, sanitizer when HTML is required, CSP |
| Links & redirects | `returnTo` validated, `rel="noopener"`, no `javascript:` URLs |
| Headers | CSP, HSTS, frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy |
| Data | No secrets in the bundle, no PII in logs / URLs / analytics |
| Dependencies | Audit in CI, lockfile, review new packages |
| Uploads | Type / size checks, server-side scan, safe previews |
| Third parties | Minimal scripts, SRI, consent |

## Authentication & sessions

- Access token in memory only; never `localStorage` / `sessionStorage`
- Refresh token in an `HttpOnly; Secure; SameSite=Lax/Strict` cookie, rotated on each refresh
- Logout calls the server (revokes the token), clears memory, cache and sensitive storage
- Session expiry and idle timeout handled with one clear message
- Login errors never reveal whether the email exists
- Rate limits respected (429 with `Retry-After`)
- Password fields: `autocomplete="current-password"` / `new-password`, paste allowed

## Authorization

- Every protected route has a guard; the server checks every request anyway
- Hidden buttons are not security: direct API calls must fail server-side
- 401 → sign in; 403 → forbidden page, no data leaks in the response UI

## XSS (cross-site scripting)

- No `dangerouslySetInnerHTML` with user or API data (lint rule)
- When HTML is required (rich text): sanitize with DOMPurify, allow-list tags
- No `eval`, `new Function`, or `setTimeout` with strings
- URLs from users checked: only `http:` / `https:` / `mailto:` (block `javascript:` / `data:`)
- Markdown rendered without raw HTML

## Links, redirects & frames

- `target="_blank"` links have `rel="noopener noreferrer"`
- `returnTo` / `next` params only same-origin relative paths (no open redirects)
- `postMessage`: check `event.origin`, send with an explicit target origin
- Third-party iframes sandboxed with the minimum permissions

## HTTP security headers (set by the host / CDN)

- `Content-Security-Policy`
  - `default-src 'self'`; `script-src 'self'` (+ hashes / nonces), no `unsafe-inline` / `unsafe-eval`
  - `connect-src` = API origin(s); `img-src` incl. needed CDNs; `frame-ancestors 'none'`
  - Start with `Content-Security-Policy-Report-Only` and a report endpoint
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` disabling unused features (camera, geolocation, …)
- `Cross-Origin-Opener-Policy: same-origin` where possible

## CSRF & CORS

- Cookie-based auth: SameSite cookies + CSRF token (or custom header) on state-changing requests
- CORS on the API allows only known origins with credentials; never `*` with credentials

## Secrets & configuration

- No secrets in `VITE_*` variables or the repo (everything in the bundle is public)
- `.env` files ignored by git; `.env.example` documents variables without values
- Source maps not public (upload to the error tracker only)
- No debug tools / dev pages in production builds

## Data & privacy

- No tokens, passwords or personal data in URLs, logs, analytics or error reports
- Sensitive data cleared on logout; not cached by service workers
- Cookie consent before analytics / marketing scripts
- Minimal data collected; masked display (card numbers, IDs)

## Dependencies & supply chain

- `npm audit --omit=dev` in CI; Dependabot / Renovate for updates
- Lockfile committed; `npm ci` in CI
- New packages reviewed: maintainers, downloads, size, install scripts
- Pin and review GitHub Actions versions

## File uploads

- Accepted types and size checked in the browser and on the server
- Real type checked (magic bytes), not only the extension
- Malware scan before files are available to others
- Previews only for picked files or trusted URLs; downloads via signed, short-lived links

## Third-party scripts

- As few as possible; loaded async; Subresource Integrity (`integrity`) for CDN files
- Each one allowed in the CSP explicitly
- Reviewed for the data they collect

## Before launch

- Security headers verified (e.g. with an online header scanner)
- CSP report-only run in production without unexpected reports, then enforced
- Dependency audit clean (high / critical)
- Manual test: XSS strings in every text field, open redirect in `returnTo`, expired session, 403 pages
- Penetration test / security review for apps with sensitive data

## Related

- [Auth flows](/roadmap/auth-flows) – sessions, refresh, logout
- [Deployment](/roadmap/deployment) – where headers are configured
- [Auth & security](/roadmap/auth-security) – phase 9 (why each rule exists)
- [Error handling](/roadmap/error-handling) – never leak internals in messages
