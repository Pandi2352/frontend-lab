# Testing & quality

Confidence to change code without breaking users.

## Strategy
- Testing trophy
  - Static (types, lint) > integration > unit > end-to-end
- What to test
  - Behavior the user sees, not implementation details
- Priorities
  - Money, auth, forms and other critical paths first

## Tools
- Unit and integration
  - Vitest + React Testing Library + user-event
- Network
  - MSW handlers shared by tests and development
- End-to-end
  - Playwright across Chromium, Firefox, WebKit
- Visual regression
  - Playwright screenshots or Chromatic
- Accessibility
  - axe checks inside component and e2e tests
- Coverage
  - A hint for gaps, not a target number

## Code quality
- Linting
  - ESLint: react-hooks, compiler rules, jsx-a11y, import boundaries
- Formatting
  - Prettier + Tailwind class sorting
- Types
  - `tsc --noEmit` in CI with strict mode
- Git hooks
  - Husky + lint-staged on commit
- Team process
  - Conventional commits, PR template, review checklist

## Reliability
- Contracts
  - Tests against the API schema (OpenAPI)
- Flaky tests
  - Find the cause (timing, shared state), don't just retry
- CI
  - Every pull request runs the full suite

## Build
- Tests for the multi-step form
  - Validation, step flow, uploads with MSW, submitted JSON
- Playwright e2e
  - Fill the whole form and submit

## Related
- [Start a new project](/roadmap/new-project)
- [Coding conventions](/roadmap/coding-conventions)
