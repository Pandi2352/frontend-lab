# Testing & Code Quality

Questions 121–131. How you prove code works and keep a codebase healthy as it grows.

## Summary

| # | Question |
| --- | --- |
| 121 | [How do you decide what and how to test?](#121-how-do-you-decide-what-and-how-to-test) |
| 122 | [What is the Testing Library philosophy?](#122-what-is-the-testing-library-philosophy) |
| 123 | [How do you mock APIs in tests?](#123-how-do-you-mock-apis-in-tests) |
| 124 | [When are end-to-end tests worth it?](#124-when-are-end-to-end-tests-worth-it) |
| 125 | [What causes flaky tests and how do you fix them?](#125-what-causes-flaky-tests-and-how-do-you-fix-them) |
| 126 | [What do you look for in a code review?](#126-what-do-you-look-for-in-a-code-review) |
| 127 | [How do you handle technical debt?](#127-how-do-you-handle-technical-debt) |
| 128 | [How do you release frontend changes safely?](#128-how-do-you-release-frontend-changes-safely) |
| 129 | [How do you test custom hooks and complex components?](#129-how-do-you-test-custom-hooks-and-complex-components) |
| 130 | [What is visual regression testing and when is it worth it?](#130-what-is-visual-regression-testing-and-when-is-it-worth-it) |
| 131 | [How do you stop API mocks from drifting from the real API?](#131-how-do-you-stop-api-mocks-from-drifting-from-the-real-api) |

## Questions

### 121. How do you decide what and how to test?

Most confidence per effort comes from **integration tests** of real user flows, on top of static checks (TypeScript, lint), with unit tests for pure logic and a few end-to-end tests for critical paths (the "testing trophy"). Prioritize money, auth, forms and anything that broke before.

- Coverage is a hint for gaps, not a target

### 122. What is the Testing Library philosophy?

Test the way users use the UI: find elements by role and label (`getByRole('button', { name: 'Save' })`), interact with `user-event`, and assert on visible results. Avoid testing implementation details (state, internal methods, CSS classes), so refactors don't break tests.

- Role-based queries also check accessibility for free

### 123. How do you mock APIs in tests?

At the network level with MSW: the same handlers serve tests, local development and demos, and the app's real fetch code runs. Cover success, empty, error (401, 403, 422, 500), slow and offline cases.

- Prefer this over mocking your own modules (which tests the mock)

### 124. When are end-to-end tests worth it?

For a small set of critical journeys across the whole stack: sign up / login, checkout, the main create-edit flow. Use Playwright (multiple browsers, auto-waiting, traces), stable `data-testid` or role selectors, seeded test data, and run them in CI on every PR.

### 125. What causes flaky tests and how do you fix them?

Timing (fixed sleeps, animations, race conditions), shared state between tests, order dependence, real network / time / randomness. Fix the cause: wait for conditions not time, isolate data per test, fake timers / clock, mock the network, disable animations in tests. Quarantine and track flaky tests instead of retrying forever.

### 126. What do you look for in a code review?

Correctness and edge cases first (states: loading, empty, error; races; permissions), then security, accessibility, performance, readability, naming, tests and docs. Keep PRs small; comment on code, not people; separate must-fix from suggestions; automate style checks so reviews focus on logic.

### 127. How do you handle technical debt?

Make it visible (tickets with impact), fix it close to feature work ("boy scout rule"), reserve regular time, and prioritize by cost of delay: debt that slows every change or causes incidents first. Refactor in small, tested steps; avoid big-bang rewrites.

### 128. How do you release frontend changes safely?

Small, frequent deploys; CI gate (types, lint, tests, build, bundle budget); preview deploys per PR; feature flags to ship code dark and roll out gradually; monitoring of errors and Web Vitals per release; quick rollback; handling of stale tabs (chunk-load errors after deploy).

### 129. How do you test custom hooks and complex components?

Test hooks through a small component that uses them, or with `renderHook`, asserting on behavior (returned values after actions, effects on mocked APIs) rather than internals. For complex components, test user flows (open, type, select, submit) and every state (loading, empty, error, disabled), with the network mocked.

### 130. What is visual regression testing and when is it worth it?

Screenshots of components or pages compared with approved baselines (Playwright screenshots, Chromatic). Worth it for design systems and complex layouts where CSS changes silently break things. Keep snapshots stable (fixed data, fonts, animations off) and review diffs as part of PRs.

### 131. How do you stop API mocks from drifting from the real API?

Generate types and mocks from the OpenAPI schema, validate responses with the same Zod schemas in tests and runtime, run contract tests against the real API in CI (or consumer-driven contracts), and keep a few end-to-end tests against a real staging backend.

## Related

- [Testing & quality](/roadmap/testing-quality) – phase 13
- [Deployment & hosting](/roadmap/deployment)
