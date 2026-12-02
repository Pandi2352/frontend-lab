# Deployment & Hosting

From `npm run build` to users: environments, hosting options, SPA routing, caching, security headers, CI/CD and rollbacks.

> A Vite app builds to static files (`dist/`). Hosting = serve those files fast, send every unknown path to `index.html`, cache hashed files forever and `index.html` never.

## Environments

| Environment | Purpose | Data | Deploys |
| --- | --- | --- | --- |
| Local | Development | Mock (MSW) or local backend | `npm run dev` |
| Preview | One per pull request | Staging API | Automatic on every PR |
| Staging | Final check, like production | Staging API (copy of prod shape) | On merge to main |
| Production | Users | Production API | Manual approval or tag |

- Same build for staging and production when possible; differences only in runtime config
- Environment shown in the UI outside production (banner / badge)

## Build

- `npm ci && npm run verify` (format, lint, types, checks, build)
- Output: `dist/` with hashed assets (`assets/index-3f2a1c.js`)
- `VITE_*` variables are baked in at build time
  - For one build in many environments: load `/config.json` at startup instead
- Source maps generated, uploaded to the error tracker, not deployed publicly
- Bundle size checked against a budget

## Hosting options

| Option | Good for | Notes |
| --- | --- | --- |
| Vercel / Netlify | Fast setup, previews per PR | Rewrites + headers in a config file |
| Cloudflare Pages | Global CDN, cheap | `_redirects` / `_headers` files |
| S3 + CloudFront (AWS) | AWS shops, full control | 403 / 404 → `index.html` error responses, cache policies |
| Azure Static Web Apps | Azure shops | `staticwebapp.config.json` |
| Docker + nginx | Self-hosted, Kubernetes | `try_files`, headers in nginx config |
| Same server as the API | Simple setups | API serves `dist/`, same origin (no CORS) |

## SPA routing fallback

- Every path that is not a file serves `index.html` (client router takes over)
  - nginx: `try_files $uri $uri/ /index.html;`
  - Netlify: `/* /index.html 200`; Vercel: rewrite `/(.*)` → `/index.html`
- Real 404 for missing assets (`/assets/*` must not fall back to HTML)
- Deep-link refresh tested (`/settings/general` reload works)

## Caching

| File | Cache-Control |
| --- | --- |
| `/assets/*` (hashed) | `public, max-age=31536000, immutable` |
| `index.html` | `no-cache` (always revalidate) |
| `/config.json`, service worker | `no-cache` |
| Images / fonts without hash | Short cache or add a hash |

- Compression: Brotli (fallback gzip)
- HTTP/2 or HTTP/3 enabled
- CDN in front of the origin

## Security headers

- Set at the host / CDN (not in HTML meta when avoidable)
  - CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors`
- HTTPS only; redirect HTTP → HTTPS

## Docker + nginx (self-hosting)

- Multi-stage image: Node builds, nginx (alpine) serves `dist/`
- nginx config: SPA fallback, cache headers, gzip / brotli, security headers, `/healthz`
- Non-root user, read-only file system where possible
- API reverse proxy (`/api` → backend) to stay same-origin

## CI/CD pipeline

- On pull request
  - `npm ci` → `npm run verify` → audit → preview deploy → comment the preview URL
- On merge to main
  - Build once → deploy to staging → smoke tests → promote the same build to production
- Release
  - Version (semver / date), changelog, git tag, release in the error tracker (with source maps)

## Rollback & new versions

- Keep previous builds; one-click rollback (or redeploy the previous tag)
- Old tabs after a deploy
  - Old chunks may be gone: catch chunk-load errors, reload once
  - Or keep old assets for a few days (append-only asset storage)
  - Optional "New version available – Reload" prompt
- Feature flags to turn off a broken feature without redeploying

## After deploy

- Smoke check: home loads, sign in, one key flow, deep link refresh, 404 page
- Error tracker: no new error spike for the release
- Web Vitals and uptime monitoring alerts on

## Checklist

- Unknown paths → `index.html`; deep links survive reload
- Hashed assets cached forever, `index.html` not cached
- Security headers and HTTPS live
- Source maps uploaded, not public
- Preview deploys per PR, staging before production
- Rollback tested; chunk-load errors handled
- Environment variables documented; no secrets in the bundle

## Related

- [Start a new project](/roadmap/new-project) – scripts and CI gate
- [Security checklist](/roadmap/security-checklist) – headers in detail
- [Tooling, CI/CD & deploy](/roadmap/tooling-devops) – phase 14
- [Production readiness](/roadmap/production-readiness) – phase 15
