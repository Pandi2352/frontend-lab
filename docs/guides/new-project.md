# Start a New Project

Step by step, from an empty folder to a production launch: React + TypeScript + Vite + Tailwind CSS v4 + React Router. Do the steps in order; each one ends with "Done when", so you know when to move on.

> Steps 1–9 are the foundation (one to two weeks, reused by every project). Feature work starts at step 10. The automated gate from step 4 on is `npm run verify` (format, lint, types, architecture rules, build).

## Summary

| Stage | Steps | Result |
| --- | --- | --- |
| Plan | 1 | Scope, pages, decisions written down |
| Foundation | 2–6 | Project, TypeScript, quality gates, folders, config, styling |
| App shell | 7–9 | Providers, routing, layouts, error pages, base components |
| Data & auth | 10–11 | API client, auth flows, server state |
| Features | 12 | Modules built on the foundation |
| Quality | 13–16 | Responsive, accessible, tested, fast, secure |
| Ship | 17–19 | CI/CD, hosting, monitoring, launch, after launch |

---

## Plan

### Step 1 – Plan the project

- Write down what the app does
  - Users and roles, main modules (e.g. users, invoices, reports), must-have vs later
- List the pages
  - Use the Pages guide: auth, error, account, settings, each module's list / detail / create / edit
- Make the big decisions and record why
  - SPA or SSR, auth model (cookie + memory token), state, styling, component approach, testing
- Agree on browsers, devices and targets
  - Last 2 versions of evergreen browsers, Safari ≥ 16; phone to wide desktop; WCAG 2.2 AA; Lighthouse goals
- Get the API contract (OpenAPI) or agree on it with the backend

> Done when: page list, module list and decision records exist, and the backend contract is known.

## Foundation

### Step 2 – Create the project

- Node.js version that Vite supports
  - Pin it: `.nvmrc` + `"engines"` in package.json
- `npm create vite` (React + TypeScript), then install React Router and react-icons (or your icon set)
- Tailwind CSS v4 with `@tailwindcss/vite` (`@import "tailwindcss"`)
- Path alias `@/` → `src/` in both `vite.config.ts` and `tsconfig.app.json`
- Dev proxy `/api` → the backend (same origin, so cookies work)
- `.gitignore`: `node_modules`, `dist`, `.env`, `.env*.local`; lockfile committed
- `.editorconfig` + `.gitattributes`: LF line endings, UTF-8, 2 spaces
- Remove template leftovers (`App.css`, sample images, logos, generic title)
- First commit, remote repository, main branch protected

> Done when: `npm run dev` shows a blank page with Tailwind working and `@/` imports resolve.

### Step 3 – TypeScript

- Compiler options: bundler resolution, `noEmit`, `react-jsx`, DOM + DOM.Iterable libs
- `"strict": true` in the app and node configs
- Extra checks
  - `noUncheckedIndexedAccess`, `noImplicitOverride`, `noImplicitReturns`
  - `forceConsistentCasingInFileNames`, `useUnknownInCatchVariables`
  - `exactOptionalPropertyTypes` optional (strict but noisy)
- `verbatimModuleSyntax: true` (type-only imports stay `import type`)
- `src/types/env.d.ts`: typed `ImportMetaEnv` for every `VITE_*` variable; `vite/client` types referenced
- Script: `npm run typecheck` (`tsc -b`)

> Done when: `npm run typecheck` passes with strict mode on.

### Step 4 – Code quality gates

- Linter (ESLint or oxlint)
  - React + hooks rules, TypeScript, import, jsx-a11y; CI fails on warnings
  - `rules-of-hooks`, `exhaustive-deps`, `jsx-key`, `no-danger`, `no-explicit-any`, `consistent-type-imports`, `import/no-cycle`, `no-duplicates`, `eqeqeq`, `no-console` (warn / error allowed)
  - `localStorage` / `sessionStorage` only through one storage module
- Prettier + `prettier-plugin-tailwindcss`, `endOfLine: lf`, 100 columns; import order (packages → `@/` → relative)
- Architecture check script (`npm run check:architecture`)
  - `import.meta.env` only in `src/config/env.ts`; `fetch` only in `src/lib/api/`
  - No feature-to-feature imports (only the auth public index); features never import `app/`
  - `components/`, `hooks/`, `lib/` never import `features/` or `app/`; `lib/` never imports React
  - No raw colors outside theme files; only agreed radius / shadow tokens
  - File naming: components `PascalCase.tsx`, hooks `useCamelCase.ts`, others kebab-case
- Scripts

| Script | Purpose |
| --- | --- |
| `dev` / `build` / `preview` | Dev server, `tsc -b && vite build`, serve `dist/` |
| `lint` / `lint:fix` | Linter (warnings fail) / auto-fix |
| `format` / `format:check` | Prettier write / check |
| `typecheck` | Types only |
| `check:architecture` | Boundaries, env, network, colors, naming |
| `check:contrast` | WCAG contrast of every theme preset × mode |
| `verify` | Everything CI runs, in order: format → lint → types → architecture → build |
| `analyze` | Bundle size report |
| `project:init` | Rename the starter for a new project (name, slug, brand) |

- Optional pre-commit hook (lint-staged: Prettier + linter on staged files); commit convention written down

> Done when: `npm run verify` passes and fails on purpose when you break a rule.

### Step 5 – Folders, config and environment

- Create the folder structure (folders appear with their first file; no `.gitkeep`)
  - `app/`, `components/`, `features/`, `pages/`, `config/`, `hooks/`, `lib/`, `types/`, `styles/`, `assets/`
- `src/config/env.ts` is the only reader of `import.meta.env`
  - Parses, defaults and validates at startup; exports a typed, frozen `env`; fails loudly on bad values
  - `VITE_API_BASE_URL` (default `/api/v1`), `VITE_API_TIMEOUT_MS` (default 30000)
  - Optional: `VITE_APP_ENV`, `VITE_SENTRY_DSN`, `VITE_DEFAULT_LOCALE`
- `.env.example` documents every variable; no secrets in `VITE_*` (everything ships to the browser)
- App config: `app.config.ts` (name, logo, links), `features.config.ts` (flags), `navigation.config.ts`, `layout.config.ts`, `paths.ts` (every URL as a constant or builder)
- `index.html` filled from the app config at build: `lang`, title, description, application name, theme-color
- Branding in `public/brand/`: `logo.svg`, `logo-dark.svg`, `logo-mark.svg`, `apple-touch-icon.png`, `og-image.png`, favicon; SVGs optimized

> Done when: changing the app name in one config file changes the title, logo and favicon.

### Step 6 – Styling and theme

- `styles/` split: `index.css` (imports only), `tokens.css` (`@theme`), `themes.css` (presets × modes), `base.css`, `utilities.css`
- Semantic tokens: background, surface, muted, border, ring, primary, secondary, accent, success, warning, danger, info (+ foregrounds)
- Dark mode as a variant on `[data-mode="dark"]` (user's choice wins over the OS); light / dark / system
- No-flash theme script in `index.html`; `color-scheme` set
- Fonts: system stack, or self-hosted with `font-display: swap` (no third-party font request)
- Base styles: focus ring token, reduced motion, thin scrollbars, selection color

> Done when: switching light / dark / preset changes every color without touching a component, and contrast checks pass.

## App shell

### Step 7 – Wiring and routing

- `main.tsx` mounts `<App />` only; `app/App.tsx` = `<Providers>` + `<RouterProvider>`
- `Providers.tsx` in a fixed order, each added only when used
  - ErrorBoundary → Theme → Query client → Auth → Tooltip → Toaster
- `createBrowserRouter` with one `*.routes.tsx` file per area; every page lazy-loaded
- Route `handle`: `title`, `breadcrumb`, `permission`, `featureFlag`
- `errorElement` at the root and per layout; 404 catch-all; redirects
- Suspense fallback: top progress bar or skeleton (no layout shift)
- Focus moves to the page `<h1>` and the document title updates on navigation

> Done when: every route is lazy, unknown URLs show 404, and a thrown error shows the route error page.

### Step 8 – Layouts and error pages

- Layouts: `AppLayout` (sidebar + navbar + content), `AuthLayout`, `PublicLayout`
- Sidebar from the navigation config: groups, active state, collapse, mobile drawer, saved state
- Navbar: breadcrumbs, search / command menu (Ctrl/⌘+K), user menu, theme toggle, notifications
- Skip link, landmarks (`header`, `nav`, `main`, `aside`), one scroll container (no double scrollbars)
- Error & status pages: 404, 403, session expired, 500 / route error, offline banner, maintenance, rate limited, new version / chunk reload
- Planned / coming-soon page generated from the navigation config
- Kitchen-sink page (development only) for every component in every state

> Done when: every error page is reachable and the layout works at 320 px, 768 px and 1920 px.

### Step 9 – Base UI components

- Build the first set with every variant, size, state, keyboard and ARIA
  - Button, IconButton, Input, Field + Label + FormMessage, Card, Badge, Spinner, Alert
  - Select, Checkbox, RadioGroup, Switch, Textarea, Dialog, DropdownMenu, Tooltip, Toast
  - Tabs, Pagination, Breadcrumbs, EmptyState, ErrorState, Skeleton, PageHeader, PageContainer
- Generic hooks: debounce, local storage, media query, click outside, disclosure, focus trap, scroll lock, query params, online status
- Each component on the kitchen-sink page, checked in light and dark

> Done when: a new page can be built from these components without one-off styles.

## Data & auth

### Step 10 – API client and server state

- `lib/api/client.ts`: the only `fetch`; base URL, timeout, abort, request id, envelope unwrap, pagination helper
- One typed `ApiError` (status, code, message, field errors, request id, retry-after)
- TanStack Query: defaults (retry rules, stale times), query key factories, devtools in dev
- Zod schemas for responses; types from schemas or OpenAPI codegen
- MSW mocks for development (normal, empty, slow and error scenarios)
- Timeout (distinct error), 429 with `Retry-After`, offline handling

> Done when: one feature list loads through a query hook with loading, empty, error and success states.

### Step 11 – Authentication

- Session check on app start (refresh call) with a full-page loader
- Access token in memory only; refresh token in an HttpOnly cookie; one shared refresh on 401
- Pages: login, register, verify email, forgot / reset password, 2FA, accept invite, locked, session expired
- Guards: `RequireAuth` (with `returnTo`), `RequireGuest`, `RequirePermission` (403)
- `returnTo` validated as a same-origin relative path
- Permissions: `usePermissions`, `PermissionGate`, menus filtered by permission
- Logout: server call, clear memory, cache and sensitive storage; sync across tabs

> Done when: sign-in survives a page reload, an expired session returns you to the same page after signing in, and a missing permission shows 403.

## Features

### Step 12 – Build modules

- One folder per module in `features/`: `api/`, `hooks/`, `components/`, `pages/`, `schemas/`, `types/`, `index.ts`
- Standard page set: list (table with URL filters), detail, create / edit (forms with server errors), import, trash
- Forms: React Hook Form + Zod, validation on blur then live, error summary, unsaved-changes warning, autosave for long forms
- Every page: title, breadcrumbs, loading / empty / error, mobile layout, permissions
- Add each module to the navigation config; planned pages show until routes exist

> Done when: each module follows the same structure and passes the quality steps below.

## Quality

### Step 13 – Responsive and accessible

- No horizontal scroll at 320 px; layouts checked at 375, 768, 1280, 1920 px
- Tables become cards or scroll with a sticky column; dialogs full-screen on phones
- Touch targets ≥ 44 px on touch screens; no hover-only actions
- Keyboard-only walkthrough of every flow; visible focus everywhere
- Screen reader check (NVDA / VoiceOver); live regions for async messages
- Contrast ≥ 4.5:1 in every preset × mode; works at 200% zoom; reduced motion respected

> Done when: axe shows no violations and every flow works with keyboard only and on a real phone.

### Step 14 – Testing

- Decide and write down the approach
  - Automated: Vitest + Testing Library + MSW, Playwright for end-to-end
  - Or manual: a written checklist per module + the kitchen-sink page
- Cover the critical paths first: auth, payments, main forms
- Automated gate either way: `npm run verify` locally and in CI

> Done when: critical flows are covered and run on every pull request.

### Step 15 – Performance

- Every page lazy; heavy widgets (charts, editors, date pickers) lazy inside pages
- Bundle budget: initial JS ≤ 200 kB gzip for the shell, checked in CI (`npm run analyze`)
- Images: modern formats, explicit width / height; fonts: preload the main weight only
- Route prefetch on hover / focus for heavy modules
- No unnecessary re-renders in the layout (profile first)
- Chunk-load failure after a deploy: reload once

> Done when: Lighthouse Performance ≥ 90 on the production build and Web Vitals are green.

### Step 16 – Security

- Never render HTML from the API (`dangerouslySetInnerHTML` banned); sanitize when HTML is required
- No secrets in the bundle or repository; source maps not public
- Content Security Policy, HSTS, `frame-ancestors 'none'`, `nosniff`, Referrer-Policy documented for hosting
- Dependency audit in CI (`npm audit --omit=dev --audit-level=high`)
- File uploads checked (type, size, real content); server-side scan

> Done when: the Security checklist passes and CSP runs in report-only without unexpected reports.

## Ship

### Step 17 – CI/CD and hosting

- CI: `npm ci` → `npm run verify` → audit → build artifact
- Preview deploy per pull request; staging before production
- Hosting with SPA fallback (unknown paths → `index.html`), hashed assets cached forever, `index.html` not cached
- Security headers at the host / CDN; HTTPS only
- Rollback tested; versioned releases with a changelog
- Browser support target documented (`build.target` / Browserslist)

> Done when: a merge to main deploys automatically, deep links survive reload, and rollback works.

### Step 18 – Monitoring and launch

- Error tracking (Sentry): releases, source maps, no personal data
- Analytics with consent; Web Vitals reporting; uptime checks and alerts
- README: quick start, scripts, environment, folder structure, configuration guide, adding a page / module / component, deployment, troubleshooting
- Final checks
  - `npm ci && npm run verify` passes on a clean clone
  - `npm run build && npm run preview`: deep-link refresh works; 404 for unknown URLs
  - Theme and sidebar preferences survive reload; no theme flash
  - Every theme preset and appearance option looks right on the kitchen-sink page
  - Lighthouse: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95
  - Tested in Chrome, Firefox, Safari, Edge, and on iOS / Android
  - README "start a new project" steps followed on a fresh copy

> Done when: all final checks pass and alerts reach the team.

### Step 19 – After launch

- Watch errors and Web Vitals after every release
- Dependency updates weekly; security fixes right away
- Collect feedback; keep a changelog
- Reuse: the foundation (steps 2–9) becomes your starter for the next project (`npm run project:init`)

## Related

- [Folder structure](/roadmap/folder-structure) – the target layout for step 5
- [Coding conventions](/roadmap/coding-conventions) – rules for every step
- [Pages](/roadmap/pages) – the page list for steps 1, 8 and 11
- [UI components](/roadmap/ui-components) – the component list for step 9
- [API integration](/roadmap/api-integration) – step 10 in detail
- [Auth flows](/roadmap/auth-flows) – step 11 in detail
- [Security checklist](/roadmap/security-checklist) – step 16
- [Deployment & hosting](/roadmap/deployment) – step 17
