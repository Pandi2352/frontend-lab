# Decisions

Common technical choices, with when to pick which. Write the choice and the reason down (a short decision record) so the team doesn't argue about it again.

> There is rarely a best tool, only a better fit for your team, app size and constraints. Prefer the boring, well-known option unless you have a clear reason.

## Summary

| Question | Default pick | Pick the other when… |
| --- | --- | --- |
| SPA (Vite) vs SSR (Next.js) | SPA for apps behind login | SEO, fast first paint on public pages, server-side data |
| Cookies vs tokens in storage | HttpOnly cookie (refresh) + memory (access) | Third-party API clients only (no browser) |
| Server state: TanStack Query vs Redux | TanStack Query | Almost never; Redux for complex client-only state |
| Client state: Zustand vs Redux Toolkit vs Context | Zustand (or Context for rare changes) | Redux Toolkit for large teams wanting strict patterns |
| Forms: React Hook Form vs own | React Hook Form + Zod | Tiny forms (2–3 fields) |
| Styling: Tailwind vs CSS Modules vs CSS-in-JS | Tailwind | CSS Modules for teams that prefer CSS; avoid runtime CSS-in-JS |
| Components: own vs library (MUI, shadcn/ui, Radix) | Headless primitives + own styles | Full library for internal tools with no design budget |
| REST vs GraphQL | REST (OpenAPI) | Many clients needing different shapes of the same data |
| Monorepo vs separate repos | One repo per app until code is shared | Shared UI library / several apps |
| Testing: automated vs manual | Automated for critical paths | Very early prototypes (still add `verify`) |
| npm vs pnpm vs yarn | npm (or pnpm for monorepos) | pnpm for speed / disk and workspaces |
| Linter: ESLint vs oxlint / Biome | ESLint (most plugins) | oxlint / Biome for speed when plugins aren't needed |

## SPA vs SSR

- SPA (Vite + React Router)
  - Simple hosting (static files), fast navigation, great for dashboards / admin / SaaS behind login
  - Weak for SEO and first paint of public content
- SSR / RSC (Next.js, React Router framework mode)
  - Better SEO and first paint; data on the server; more complex hosting and caching
- Mixed
  - Marketing site with SSR / static generation, app as an SPA on a subdomain

## Cookies vs tokens

- Access token in memory + refresh token in an HttpOnly cookie
  - XSS can't steal the refresh token; reload refreshes silently
- Tokens in localStorage
  - Simple, but any XSS can read them: avoid for real apps
- Pure cookie sessions (server sessions)
  - Simplest for same-site apps; needs CSRF protection

## TanStack Query vs Redux (server data)

- TanStack Query: caching, dedupe, refetch, retries, pagination, optimistic updates built in
- Redux / RTK Query: fine if the app is already deep in Redux; otherwise more code for the same result
- Rule: server data in a query cache, not in a global client store

## Zustand vs Redux Toolkit vs Context (client state)

- Context: rarely changing values (theme, user, locale); re-renders all consumers on change
- Zustand: small API, selectors, no providers; good default for shared client state
- Redux Toolkit: strict patterns, devtools, middleware; good for large teams and complex flows
- URL: filters, page, tab (often the best "store")

## Tailwind vs CSS Modules vs CSS-in-JS

- Tailwind: fast, consistent with tokens, no naming, tiny CSS output
- CSS Modules: plain CSS, scoped names; more files and naming
- Runtime CSS-in-JS (styled-components, Emotion): runtime cost, issues with server components; avoid for new apps

## Own components vs UI library

- Own components on headless primitives (Radix / React Aria / own primitives)
  - Full control of design and behavior; more work up front
- Copy-in kits (shadcn/ui)
  - Own the code, fast start; still review accessibility and keep them consistent
- Full libraries (MUI, Ant Design, Mantine)
  - Fastest for internal tools; harder to match a custom design; larger bundles

## REST vs GraphQL

- REST + OpenAPI: simple caching, generated types, works everywhere
- GraphQL: one endpoint, clients pick fields, great with many clients; needs schema governance, caching is harder
- tRPC: end-to-end types when frontend and backend are one TypeScript codebase

## Monorepo vs separate repos

- Separate repos: simple CI, clear ownership
- Monorepo (pnpm workspaces / Turborepo): share UI, types and configs across apps; needs build caching and boundaries

## Writing a decision record

- Title, date, status (proposed / accepted / replaced)
- Context: the problem and constraints
- Options considered with pros / cons
- Decision and why
- Consequences: what becomes easier / harder, when to revisit

## Related

- [API integration](/roadmap/api-integration) – Query patterns in practice
- [Auth flows](/roadmap/auth-flows) – the cookie + memory token model
- [State management](/roadmap/state-management) – phase 6
- [Advanced topics](/roadmap/advanced) – SSR and server components
