# Routing & app architecture

An app structure that still works at 200 screens.

## Routing
- Layouts
  - Nested routes, outlets, index routes
- Data APIs
  - Loaders, actions, errorElement
- Code splitting
  - Lazy routes, one chunk per page
- Access control
  - Protected routes, role checks, redirect after login
- URL state
  - Search params, scroll restoration
- Errors
  - 404 page, route error pages, redirects

## Folder structure
- Feature folders
  - A feature owns its components, hooks, api and types
- Shared layers
  - ui / lib / config, no feature-to-feature imports
- Exports
  - Barrel files only at boundaries
- Imports
  - Absolute paths with aliases

## Scaling
- Boundaries
  - Enforce allowed imports with lint rules
- Monorepo
  - pnpm workspaces / Turborepo for app + ui library
- Micro-frontends
  - Know when they are worth it (rarely)
- Feature flags
  - Ship unfinished work hidden

## Cross-cutting
- App shell
  - Providers, error boundary, Suspense, toasts
- Configuration
  - Typed `import.meta.env` per environment
- i18n
  - Messages, Intl for dates / numbers / currency
- Observability
  - Logging and analytics in one place

## Build
- Admin app shell
  - Auth, sidebar, nested lazy routes, 404, role-based menus

## Related
- [Folder structure](/roadmap/folder-structure)
- [Pages](/roadmap/pages)
- [Auth flows](/roadmap/auth-flows)
