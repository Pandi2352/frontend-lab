# Coding Conventions

How we write code, so every file looks like one person wrote it and reviews focus on logic, not style. Formatting and most rules are enforced by Prettier, the linter and TypeScript; this page covers what tools can't decide.

> If a rule here and a tool disagree, the tool wins and this page gets fixed.

## Naming

| Kind | Convention | Example |
| --- | --- | --- |
| Component | PascalCase, named export, file = component name | `UserCard.tsx` → `export function UserCard` |
| Hook | `use` + camelCase | `useDebouncedValue` |
| Event handler prop | `on` + event | `onSelect`, `onRowClick` |
| Handler inside a component | `handle` + event | `handleSubmit` |
| Boolean | `is` / `has` / `can` / `should` | `isOpen`, `hasError`, `canEdit` |
| Constant | camelCase; UPPER_CASE only for true global constants | `maxFiles`, `API_VERSION` |
| Type / interface | PascalCase, no `I` prefix | `UserProfile`, `ButtonProps` |
| Folder / plain file | kebab-case | `date-picker/`, `api-error.ts` |
| CSS variable | `--group-name` | `--color-primary` |

- Names say what something is, not how it is built (`activeUsers`, not `filteredArray`)
- No abbreviations except common ones (`id`, `url`, `api`, `props`)
- Same word for the same thing everywhere (pick "remove" or "delete", not both)

## Components

- One component per file (small private helpers in the same file are fine)
- Props
  - Typed with a `type`, documented with a short comment when not obvious
  - Extend the native element props for wrappers (`ComponentPropsWithRef<'button'>`)
  - Booleans default to `false`; avoid negative names (`disabled`, not `notEnabled`)
- Keep render pure: no side effects, no `ref.current` reads, no random values
- Derive values during render instead of syncing state with effects
- Effects only to sync with outside systems, always with cleanup
- Max ~200 lines; split when a component does two jobs
- Order inside a component: hooks → derived values → handlers → early returns → JSX
- No business words in shared `components/` (users, invoices belong to a feature)

## TypeScript

- `strict` on; no `any` (use `unknown` and narrow)
- No non-null `!` unless the reason is obvious or commented
- Discriminated unions for variants instead of many optional props
- `import type` for types
- Validate external data (API, storage, URL) at the boundary
- Exhaustive `switch` with `never` for unions

## Styling

- Tailwind classes only; no inline styles except dynamic values (width %, transforms)
- Design tokens / theme colors, not raw hex values
- Class order sorted by the Prettier plugin
- Merge outside classes with `cn()` (tailwind-merge) so `className` overrides work
- Variants in a map or helper, not long nested ternaries

## Imports & files

- Order: packages → `@/` aliases → relative (sorted by the tool)
- Absolute `@/` imports across folders; relative only inside the same folder
- Respect the import rules from Folder structure (no feature-to-feature imports)
- Barrel `index.ts` only at component / feature boundaries
- Named exports everywhere (default only where a tool needs it)

## Comments

- Explain **why**, not what the code already says
- Top-of-file comment for components: purpose + usage example
- `TODO(name): …` with an owner, never bare TODOs
- Remove commented-out code (git keeps history)

## State & data

- Server data in TanStack Query, not in global stores
- URL for shareable state (filters, page, tab)
- Local state as close to where it is used as possible
- No duplicate state (one source of truth)

## Errors & async

- Every request has loading, error and empty UI
- `try / catch` around async event handlers; show a message, report unexpected errors
- Ignore aborted requests; never leave a spinner forever

## Accessibility

- Real elements (`button`, `a`, `label`, `input`) before ARIA
- Every control has an accessible name; icon-only buttons need `aria-label`
- Visible focus; keyboard works for every interaction

## Git & reviews

- Small focused commits and pull requests (one concern each)
- Commit messages in the imperative: "Add password strength meter"
- Before pushing: `npm run verify` passes
- Review checklist: correctness, states (loading / empty / error), a11y, types, naming, no dead code, docs updated

## Related

- [Folder structure](/roadmap/folder-structure) – where files go and import rules
- [Start a new project](/roadmap/new-project) – linters, formatters, scripts
- [Hooks](/roadmap/hooks) – rules for writing hooks
- [TypeScript for React](/roadmap/typescript-react) – phase 2
