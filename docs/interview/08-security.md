# Security

Questions 109–120. Frontend security an experienced developer is expected to explain and implement.

## Summary

| # | Question |
| --- | --- |
| 109 | [What is XSS and how does React help?](#109-what-is-xss-and-how-does-react-help) |
| 110 | [Where should you store auth tokens?](#110-where-should-you-store-auth-tokens) |
| 111 | [What is CSRF and how do you prevent it?](#111-what-is-csrf-and-how-do-you-prevent-it) |
| 112 | [What is a Content Security Policy?](#112-what-is-a-content-security-policy) |
| 113 | [How does OAuth 2 / OIDC login with PKCE work in a SPA?](#113-how-does-oauth-2-oidc-login-with-pkce-work-in-a-spa) |
| 114 | [What are open redirects and unsafe URLs?](#114-what-are-open-redirects-and-unsafe-urls) |
| 115 | [Can you keep secrets in frontend environment variables?](#115-can-you-keep-secrets-in-frontend-environment-variables) |
| 116 | [How do you reduce supply-chain risk?](#116-how-do-you-reduce-supply-chain-risk) |
| 117 | [What is clickjacking and how do you prevent it?](#117-what-is-clickjacking-and-how-do-you-prevent-it) |
| 118 | [How do you use iframes and `postMessage` securely?](#118-how-do-you-use-iframes-and-postmessage-securely) |
| 119 | [How do you protect sensitive data in the browser?](#119-how-do-you-protect-sensitive-data-in-the-browser) |
| 120 | [How do you implement "log out everywhere" and session security?](#120-how-do-you-implement-log-out-everywhere-and-session-security) |

## Questions

### 109. What is XSS and how does React help?

Cross-site scripting: attacker-controlled data runs as script in your page (stored, reflected or DOM-based) and can steal sessions or act as the user. React escapes text in JSX by default.

- Holes: `dangerouslySetInnerHTML`, `href` / `src` with `javascript:` URLs, direct DOM APIs (`innerHTML`), third-party scripts, server-rendered unescaped data
- Defenses: sanitize required HTML (DOMPurify), validate URLs, strict CSP, never `eval`

### 110. Where should you store auth tokens?

Best for browsers: short-lived access token in memory and the refresh token in an `HttpOnly; Secure; SameSite` cookie, with refresh rotation. `localStorage` is readable by any XSS, so avoid it for real sessions. Same-site apps can simply use server sessions with cookies.

- On 401: one shared refresh, retry once, otherwise sign out with `returnTo`

### 111. What is CSRF and how do you prevent it?

Cross-site request forgery: another site makes the user's browser send an authenticated request (cookies are attached automatically). Prevent with `SameSite=Lax/Strict` cookies, CSRF tokens or a custom header on state-changing requests, and never changing state with GET.

- Bearer tokens in headers aren't sent automatically, so they aren't CSRF-prone (but are XSS-prone if stored in JS-readable places)

### 112. What is a Content Security Policy?

A response header that tells the browser which sources may load scripts, styles, images, frames and connections. A strict CSP (`script-src 'self'` with nonces / hashes, no `unsafe-inline` / `unsafe-eval`) turns most XSS into a blocked request.

- Roll out with `Content-Security-Policy-Report-Only` first; add `frame-ancestors 'none'` against clickjacking

### 113. How does OAuth 2 / OIDC login with PKCE work in a SPA?

Authorization Code flow with PKCE: the app creates a random `code_verifier`, sends its hash (`code_challenge`) with the redirect to the identity provider, receives a one-time `code` on the callback, and exchanges code + verifier for tokens. The verifier proves the same app started the flow; no client secret is needed.

- Validate `state` (CSRF) and `nonce`; prefer a backend-for-frontend that keeps tokens in HttpOnly cookies

### 114. What are open redirects and unsafe URLs?

A `returnTo` / `next` parameter that accepts any URL lets attackers send users from your trusted domain to a phishing site after login. Allow only same-origin relative paths. Also block `javascript:` / `data:` URLs from user input in links, and add `rel="noopener noreferrer"` to `target="_blank"` links.

### 115. Can you keep secrets in frontend environment variables?

No. Everything in the bundle (including `VITE_*` / `NEXT_PUBLIC_*` values) is public. API keys that must be secret belong on a server or proxy; public keys must be restricted (domain, scope, quotas). Keep source maps private.

### 116. How do you reduce supply-chain risk?

Use few, well-maintained dependencies; commit lockfiles and install with `npm ci`; run `npm audit` / Dependabot / Renovate; review new packages (maintainers, install scripts, size); pin CI actions; load third-party scripts with Subresource Integrity and allow them explicitly in CSP.

### 117. What is clickjacking and how do you prevent it?

An attacker loads your page in an invisible iframe and tricks users into clicking it. Prevent framing with `Content-Security-Policy: frame-ancestors 'none'` (or a list of allowed parents) and `X-Frame-Options: DENY` for old browsers.

### 118. How do you use iframes and `postMessage` securely?

Sandbox third-party iframes with only the permissions they need (`sandbox="allow-scripts"`), never mix `allow-scripts` with `allow-same-origin` for untrusted content, send messages with an explicit `targetOrigin` (never `*` for sensitive data), and in listeners check `event.origin` and validate the message shape before acting.

### 119. How do you protect sensitive data in the browser?

Collect less; never log tokens or personal data (consoles, analytics, error reports); mask values on screen; avoid caching sensitive API responses (`Cache-Control: no-store`) and in service workers; clear memory, query caches and storage on logout; set `autocomplete="off"` only where it truly matters (never on login fields); add idle timeout for high-risk apps.

### 120. How do you implement "log out everywhere" and session security?

The server tracks sessions / refresh-token families; logout revokes the current one, "log out everywhere" revokes all. Rotate refresh tokens on every use and treat reuse of an old token as theft (revoke the family). The frontend clears local state, syncs logout across tabs (BroadcastChannel / storage event) and handles 401 with one clean redirect.

## Related

- [Security checklist](/roadmap/security-checklist)
- [Auth flows](/roadmap/auth-flows)
