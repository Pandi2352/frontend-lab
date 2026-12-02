# Tooling, CI/CD & deploy

From a commit to users safely and repeatably.

## Build tooling
- Vite config
  - Aliases, modes, dev proxy, manual chunks
- Environment variables
  - VITE_ prefix, typed, one file per environment
- Source maps
  - Uploaded to the error tracker, not served publicly
- Browser support
  - Targets (browserslist) and needed polyfills

## CI
- Pipeline
  - Install with cache -> typecheck -> lint -> test -> build
- Preview deploys
  - One URL per pull request for review
- Checks on PRs
  - Bundle size and Lighthouse budgets
- Dependencies
  - Renovate / Dependabot with grouped updates

## Deploy
- Hosting
  - Static host / CDN: Vercel, Netlify, Cloudflare, S3 + CloudFront
- SPA routing
  - All paths fall back to index.html
- Caching
  - Hashed assets cached forever, index.html never cached
- Self-hosting
  - Docker image with nginx
- Security headers
  - Set at the host / CDN (CSP, HSTS, …)
- Rollbacks
  - Versioned releases, one-click rollback

## Release
- Versioning
  - Semantic versions and changelogs
- Gradual rollout
  - Feature flags, percentage rollouts
- Old tabs after a deploy
  - Handle chunk load errors, prompt to reload

## Build
- Ship this lab
  - CI pipeline, preview deploys, production deploy with security headers

## Related
- [Deployment & hosting](/roadmap/deployment)
- [Start a new project](/roadmap/new-project)
- [Security checklist](/roadmap/security-checklist)
