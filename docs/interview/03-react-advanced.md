# React Advanced & Performance

Questions 38–54. Rendering performance, concurrent features, React 19, the compiler, server components and patterns for reusable components.

## Summary

| # | Question |
| --- | --- |
| 38 | [Why does a component re-render, and how do you avoid unnecessary renders?](#38-why-does-a-component-re-render-and-how-do-you-avoid-unnecessary-renders) |
| 39 | [When do `memo`, `useMemo` and `useCallback` help?](#39-when-do-memo-usememo-and-usecallback-help) |
| 40 | [What does the React Compiler do?](#40-what-does-the-react-compiler-do) |
| 41 | [`useTransition` vs `useDeferredValue`?](#41-usetransition-vs-usedeferredvalue) |
| 42 | [How do Suspense and lazy loading work?](#42-how-do-suspense-and-lazy-loading-work) |
| 43 | [What are Actions, `useActionState` and `useOptimistic` in React 19?](#43-what-are-actions-useactionstate-and-useoptimistic-in-react-19) |
| 44 | [Server Components vs client components?](#44-server-components-vs-client-components) |
| 45 | [What is hydration and why do hydration errors happen?](#45-what-is-hydration-and-why-do-hydration-errors-happen) |
| 46 | [How do you render 10,000 rows fast?](#46-how-do-you-render-10-000-rows-fast) |
| 47 | [Explain compound components and headless components.](#47-explain-compound-components-and-headless-components) |
| 48 | [What makes a good custom hook?](#48-what-makes-a-good-custom-hook) |
| 49 | [A page is slow. How do you find out why?](#49-a-page-is-slow-how-do-you-find-out-why) |
| 50 | [What does "concurrent rendering" actually mean?](#50-what-does-concurrent-rendering-actually-mean) |
| 51 | [What is `useSyncExternalStore` and what problem is "tearing"?](#51-what-is-usesyncexternalstore-and-what-problem-is-tearing) |
| 52 | [What code-splitting and prefetching strategy do you use?](#52-what-code-splitting-and-prefetching-strategy-do-you-use) |
| 53 | [Router loaders vs fetching inside components?](#53-router-loaders-vs-fetching-inside-components) |
| 54 | [How do you build a design-system component that is fully accessible?](#54-how-do-you-build-a-design-system-component-that-is-fully-accessible) |

## Questions

### 38. Why does a component re-render, and how do you avoid unnecessary renders?

It re-renders when its state changes, its parent re-renders, or a context it reads changes. Props changing alone don't trigger it; the parent rendering does.

- Move state down to where it's used; lift expensive children out (pass as `children`)
- Split context or use selectors; keep context values stable
- `memo` for expensive children with stable props
- Measure first: most re-renders are cheap

### 39. When do `memo`, `useMemo` and `useCallback` help?

`memo` skips re-rendering a component when props are equal. `useMemo` caches a computed value; `useCallback` caches a function, so a memoized child or an effect dependency stays stable.

- They only help together: `useCallback` is pointless if the child isn't memoized and no effect depends on it
- They cost memory and comparisons; use them for measured problems or stable references
- With the React Compiler most manual memoization becomes unnecessary

### 40. What does the React Compiler do?

A build-time compiler that automatically memoizes components and values, as if `memo` / `useMemo` / `useCallback` were applied where safe. It relies on the Rules of React: pure render, no ref reads during render, no mutation of props / state.

- Its ESLint rules flag code it can't optimize (impure calls, ref access in render, setState in effects)
- Write idiomatic React; don't fight it with manual memo everywhere

### 41. `useTransition` vs `useDeferredValue`?

Both mark work as **non-urgent** so typing and clicks stay responsive. `useTransition` wraps a state update you control (`startTransition(() => setTab(x))`) and gives `isPending`. `useDeferredValue` gives a lagging copy of a value you receive (e.g. a search query from props) to render expensive results with.

- Urgent update (the input) renders first; the slow list renders after and can be interrupted
- Not a replacement for debouncing network requests

### 42. How do Suspense and lazy loading work?

`React.lazy(() => import('./Page'))` loads code on demand; `<Suspense fallback>` shows a fallback while children are waiting (code, or data from a Suspense-enabled source / `use(promise)`).

- Place boundaries where a loading state makes sense (page, panel), not around every component
- Transitions keep the old UI visible instead of flashing a fallback
- Route-level splitting gives the biggest bundle wins

### 43. What are Actions, `useActionState` and `useOptimistic` in React 19?

Actions are async functions used in transitions (including `<form action={fn}>`); React tracks pending state, errors and ordering for you. `useActionState` keeps the result / error of the last submit plus `isPending`. `useOptimistic` shows the expected result immediately and rolls back if the action fails.

- `useFormStatus` reads the pending state of the parent form (submit buttons)
- Works on the client and with Server Functions

### 44. Server Components vs client components?

Server Components render only on the server (or at build): they can read data directly, ship no JavaScript, and can't use state, effects or browser APIs. Client components (`'use client'`) are interactive and hydrate in the browser.

- Keep data fetching and heavy, static parts on the server; push `'use client'` to the leaves
- Props from server to client must be serializable
- Needs a framework (Next.js App Router, React Router framework mode)

### 45. What is hydration and why do hydration errors happen?

Hydration attaches React to server-rendered HTML. It expects the first client render to produce the same markup. Mismatches come from rendering different output on server and client: `Date.now()`, random ids, `window` checks, locale formatting, invalid HTML nesting.

- Use `useId` for ids, render client-only values after mount, keep HTML valid
- `suppressHydrationWarning` only for unavoidable text differences (timestamps)

### 46. How do you render 10,000 rows fast?

Virtualization: render only the rows in (and near) the viewport, with spacer height for the rest (TanStack Virtual, react-window, or own with `IntersectionObserver` / scroll math). Plus server pagination or infinite loading so the browser never holds everything.

- Stable row heights (or measured) and stable keys
- Keep row components cheap and memoized; avoid inline heavy work
- Accessibility: keep `aria-rowcount` / `aria-rowindex` for screen readers

### 47. Explain compound components and headless components.

Compound components share implicit state through context (`<Tabs><Tabs.List/><Tabs.Panel/></Tabs>`), giving flexible markup with one source of truth. Headless components / hooks provide behavior and accessibility without styles (`useCombobox`, Radix, React Aria), and you supply the markup.

- Good library design: controlled + uncontrolled, sensible defaults, slots, `asChild` / polymorphic `as`
- Keep accessibility in the behavior layer so every styled variant is accessible

### 48. What makes a good custom hook?

It extracts reusable **stateful logic** (not UI), starts with `use`, follows the rules of hooks, and returns a small, stable API.

- One job per hook; accept options, return values + actions
- Clean up everything it subscribes to; handle StrictMode double effects
- Use `useSyncExternalStore` for external stores, `useEffectEvent` for latest callbacks in effects
- Don't wrap TanStack Query / React Hook Form in thin hooks with no added value

### 49. A page is slow. How do you find out why?

Measure before changing code: React DevTools Profiler (what rendered, why, how long), Chrome Performance panel (long tasks, layout, scripting), Lighthouse / Web Vitals (LCP, INP, CLS).

- Typical causes: big bundles, request waterfalls, unvirtualized lists, context re-render storms, expensive work in render, layout thrashing, large images
- Fix the biggest measured item, re-measure, repeat

### 50. What does "concurrent rendering" actually mean?

React can prepare a new UI in the background and interrupt that work when something more urgent happens (typing), then continue or throw it away. Nothing runs in parallel threads; rendering is split into interruptible units. Transitions, Suspense and deferred values build on it.

- Renders must be pure because React may run them more than once or discard them

### 51. What is `useSyncExternalStore` and what problem is "tearing"?

`useSyncExternalStore(subscribe, getSnapshot)` safely reads state that lives outside React (stores, browser APIs like `matchMedia` / online status, localStorage). Tearing is when, during a concurrent render, different components show different versions of the same external value; the hook prevents it.

- `getSnapshot` must return the same value if nothing changed (cache derived objects)

### 52. What code-splitting and prefetching strategy do you use?

Split by route first, then by heavy feature (editors, charts, maps, PDF viewers) and rarely used UI (modals, admin). Prefetch likely next chunks on hover / focus or idle time, and use `modulepreload` for critical ones. Avoid too many tiny chunks (request overhead) and splitting things needed on first paint.

- Handle chunk-load failures after deploys (reload once)

### 53. Router loaders vs fetching inside components?

Loaders (React Router data APIs, framework loaders) start fetching when navigation starts, in parallel for nested routes, before components render — no waterfalls and no loading flash for every component. Component-level fetching is simpler but often creates parent → child waterfalls. Combine: loaders prefetch into the query cache, components read from it.

### 54. How do you build a design-system component that is fully accessible?

Start from the WAI-ARIA pattern for the widget (combobox, tabs, menu): roles, states, keyboard map, focus behavior. Implement behavior in a headless layer, style on top, support controlled / uncontrolled, forward refs and props, and test with keyboard, screen readers and axe. Document do / don't and every state on a kitchen-sink page.

## Related

- [Performance](/roadmap/performance) – phase 11
- [Advanced topics](/roadmap/advanced) – phase 16
