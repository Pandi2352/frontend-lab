# Production readiness

Everything a real app needs beyond "it works on my machine".

## Errors & monitoring
- Error boundaries
  - Per area with a friendly fallback and Retry
- Error tracking
  - Sentry: source maps, releases, user context without personal data
- Global handlers
  - window error and unhandledrejection
- Logging
  - Levels, no console noise in production
- Uptime
  - Synthetic checks on key pages and alerts

## UX states
- Every screen has
  - Loading (skeletons), empty, error, offline, no permission, not found
- Recovery
  - Retry on every request that can fail
- Messages
  - Toasts for background events, inline messages for the current task
- Destructive actions
  - Confirm, or better: allow undo

## Global audience
- i18n
  - Message catalogs, plurals, RTL layouts
- Time
  - Time zones, locale date formats
- Money and numbers
  - Currency and number formatting with Intl

## Discoverability
- SEO
  - Titles, meta descriptions, Open Graph, sitemap, robots.txt
- Rendering choice
  - SPA limits for SEO; when to use SSR or prerendering
- Analytics
  - Meaningful events, only with consent

## PWA & offline
- Installable
  - Manifest, icons, install prompt
- Offline
  - Cached app shell and an offline page
- Updates
  - "New version available" flow

## Launch checklist
- Performance
  - Lighthouse 90+ on key pages, Web Vitals tracked
- Accessibility
  - axe clean, keyboard and screen reader tested
- Security
  - Headers and CSP live, dependencies audited
- Operations
  - Error tracking and alerts working, rollback tested
- Legal and data
  - Privacy policy, cookie consent, drafts / data backed up
- Documentation
  - README, architecture notes, incident runbook

## Related
- [Error handling](/roadmap/error-handling)
- [Security checklist](/roadmap/security-checklist)
- [Deployment & hosting](/roadmap/deployment)
- [Pages](/roadmap/pages)
