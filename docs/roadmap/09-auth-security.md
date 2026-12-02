# Auth & security

Keep users and data safe in the browser.

## Authentication
- Sessions vs tokens
  - Cookie sessions vs JWT access tokens: trade-offs
  - Cookies: httpOnly, Secure, SameSite
- Token lifecycle
  - Short access token + refresh token, silent refresh
  - Logout everywhere, token revocation
- Token storage
  - Avoid localStorage (any XSS can read it); prefer httpOnly cookies or memory
- OAuth 2 / OIDC
  - Authorization code flow with PKCE, social login
- Strong login
  - MFA / OTP flows, passkeys (WebAuthn)
- Session UX
  - Idle timeout warning, expired session handling

## Authorization
- UI permissions
  - Hide or disable by role; the server still decides
- Guards
  - Route guards and per-action checks
- Status codes
  - 401 = log in again, 403 = not allowed (different UI)

## Attacks & defenses
- XSS
  - React escapes text; dangerouslySetInnerHTML only with DOMPurify
  - Never build HTML from user input
- Unsafe URLs
  - Block `javascript:` links, `rel="noopener noreferrer"` on new tabs
- CSRF
  - Cookie auth needs SameSite and CSRF tokens
- Clickjacking
  - frame-ancestors / X-Frame-Options
- Open redirects
  - Only allow known return URLs after login
- Cross-window messages
  - Check `event.origin` on postMessage, sandbox iframes

## Headers & policies
- Content-Security-Policy
  - script-src with nonces / hashes, no unsafe-inline
  - Start with report-only, then enforce
- Other headers
  - HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy
- CORS
  - What it protects (reading responses) and what it does not
- Subresource Integrity
  - `integrity` hash on CDN scripts

## Secrets & supply chain
- Env vars
  - Everything in the frontend bundle is public: no secrets
- Dependencies
  - npm audit, Dependabot / Renovate, committed lockfile
- New packages
  - Check maintainers, downloads, size, install scripts
- Third-party scripts
  - Analytics and chat widgets can read the page: limit and review

## Data
- File uploads
  - Type checks, size limits, server-side malware scan
- Personal data
  - Mask, collect less, never log it
- Privacy
  - Consent for cookies and tracking (GDPR, DPDP)

## Build
- Secure login
  - Refresh tokens in httpOnly cookies, protected routes, role-based UI
  - CSP in report-only mode with a report endpoint

## Related
- [Auth flows](/roadmap/auth-flows)
- [Security checklist](/roadmap/security-checklist)
- [Pages](/roadmap/pages)
