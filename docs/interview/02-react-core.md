# React Core

Questions 20–37. How React renders, state, effects, refs, keys and the rules that keep components correct.

## Summary

| # | Question |
| --- | --- |
| 20 | [What happens when you call `setState`?](#20-what-happens-when-you-call-setstate) |
| 21 | [How does reconciliation work and why do keys matter?](#21-how-does-reconciliation-work-and-why-do-keys-matter) |
| 22 | [Controlled vs uncontrolled components?](#22-controlled-vs-uncontrolled-components) |
| 23 | [When do you use `useEffect`, and what about cleanup and dependencies?](#23-when-do-you-use-useeffect-and-what-about-cleanup-and-dependencies) |
| 24 | [`useRef` vs `useState`?](#24-useref-vs-usestate) |
| 25 | [Lifting state up vs Context?](#25-lifting-state-up-vs-context) |
| 26 | [What is derived state and why avoid storing it?](#26-what-is-derived-state-and-why-avoid-storing-it) |
| 27 | [What is batching and what is a state snapshot?](#27-what-is-batching-and-what-is-a-state-snapshot) |
| 28 | [`useLayoutEffect` vs `useEffect`?](#28-uselayouteffect-vs-useeffect) |
| 29 | [What are error boundaries and their limits?](#29-what-are-error-boundaries-and-their-limits) |
| 30 | [What are portals for?](#30-what-are-portals-for) |
| 31 | [What does StrictMode do?](#31-what-does-strictmode-do) |
| 32 | [Why must hooks be called in the same order every render?](#32-why-must-hooks-be-called-in-the-same-order-every-render) |
| 33 | [How do refs work on components now, and what is `useImperativeHandle`?](#33-how-do-refs-work-on-components-now-and-what-is-useimperativehandle) |
| 34 | [How do class lifecycle methods map to hooks?](#34-how-do-class-lifecycle-methods-map-to-hooks) |
| 35 | [When do you choose `useReducer` over `useState`?](#35-when-do-you-choose-usereducer-over-usestate) |
| 36 | [Composition, render props and higher-order components — which and when?](#36-composition-render-props-and-higher-order-components-which-and-when) |
| 37 | [How do you generate ids for accessibility (labels, aria) correctly?](#37-how-do-you-generate-ids-for-accessibility-labels-aria-correctly) |

## Questions

### 20. What happens when you call `setState`?

React schedules a re-render of that component (and its children). On render it calls the component again with the new state, builds a new element tree, compares it with the previous one (reconciliation) and **commits** only the DOM changes. Effects run after commit.

- State updates are asynchronous and batched; the current render keeps the old value
- Setting the same value (by `Object.is`) bails out
- Children re-render too unless memoized or passed as `children`

### 21. How does reconciliation work and why do keys matter?

React compares the old and new trees by position and type. Same type at the same place → update the existing instance (state kept); different type → unmount and mount new. In lists, `key` tells React which item is which.

- Use stable, unique ids; index keys break when items are inserted, removed or reordered (state and inputs jump to the wrong row)
- Changing a key on purpose resets a component (e.g. `<Form key={userId} />`)

### 22. Controlled vs uncontrolled components?

Controlled: React state is the source of truth (`value` + `onChange`). Uncontrolled: the DOM keeps the value (`defaultValue`, read with a ref or `FormData`).

- Controlled: instant validation, formatting, dependent fields; more renders
- Uncontrolled: simpler, faster for big forms (React Hook Form uses refs)
- Reusable components should support both (`value` / `defaultValue` / `onChange`)

### 23. When do you use `useEffect`, and what about cleanup and dependencies?

Only to **synchronize with something outside React**: subscriptions, timers, DOM APIs, network, third-party widgets. Not for transforming data or responding to a click (do that during render or in the event handler).

- Cleanup runs before the next effect and on unmount: remove listeners, clear timers, abort fetches
- Dependencies must list every reactive value used; lying causes stale data, missing ones cause bugs
- Fetching in effects needs race handling (abort / ignore flag); prefer a data library or router loaders

### 24. `useRef` vs `useState`?

Both persist across renders. Changing state re-renders; changing `ref.current` does not. Refs hold DOM nodes and mutable values the UI doesn't show (timer ids, previous values, latest callback).

- Don't read or write refs during render (render must stay pure; the React Compiler enforces it)
- If the value appears on screen, it should be state

### 25. Lifting state up vs Context?

Lift state to the closest common parent when siblings need it. Use Context to avoid passing props through many layers for app-wide values (theme, user, locale).

- Context re-renders every consumer when its value changes: split contexts, keep values stable, or use a store with selectors (Zustand / `useSyncExternalStore`)
- Context is dependency injection, not a state manager by itself

### 26. What is derived state and why avoid storing it?

Values you can compute from props / state (full name, filtered list, totals). Compute them during render instead of copying into state and syncing with effects.

- Syncing causes extra renders and out-of-date values
- Expensive computations: `useMemo` (or let the React Compiler memoize)
- To reset state when a prop changes, use a `key`, not an effect

### 27. What is batching and what is a state snapshot?

React groups multiple state updates from one event (and since React 18 also from promises / timeouts) into one render. Inside a render, state is a snapshot: `setCount(count + 1)` three times adds only 1.

- Use the updater form for updates based on the previous value: `setCount(c => c + 1)`
- `flushSync` forces a synchronous update (rarely needed, e.g. scroll after adding an item)

### 28. `useLayoutEffect` vs `useEffect`?

`useLayoutEffect` runs after DOM changes but **before the browser paints**: measure layout and adjust (tooltip position, auto-size) without a visible jump. `useEffect` runs after paint and doesn't block it.

- Layout effects block painting: keep them small
- They don't run on the server (warnings in SSR)

### 29. What are error boundaries and their limits?

Class components with `getDerivedStateFromError` / `componentDidCatch` that catch errors thrown while rendering their children and show a fallback instead of a blank app. Routers offer the same per route (`errorElement`).

- They don't catch errors in event handlers, async code, timers or the boundary itself: handle those with try / catch and state
- Place them per area (page, widget) with reset on navigation; report errors to monitoring

### 30. What are portals for?

`createPortal(children, domNode)` renders into another DOM node (usually `body`) while staying in the React tree: context works and events bubble through React parents.

- Use for modals, menus, toasts, tooltips that must escape `overflow: hidden` or z-index stacking
- Native `<dialog>` / popover top layer can replace some portals

### 31. What does StrictMode do?

Development only: renders components twice, runs effects mount → unmount → mount, and warns about deprecated APIs. It exposes impure renders and missing effect cleanup before users see the bugs.

- If something breaks under StrictMode, the code was already wrong (e.g. a subscription without cleanup)

### 32. Why must hooks be called in the same order every render?

React stores hook state in a list per component and matches each call by its position. A hook inside a condition, loop or early return shifts the positions, so state goes to the wrong hook. Hence the rules: call hooks at the top level of components or custom hooks only (React 19's `use` is the exception: it can be called conditionally).

### 33. How do refs work on components now, and what is `useImperativeHandle`?

In React 19 `ref` is a normal prop for function components (no `forwardRef`). `useImperativeHandle(ref, () => ({ focus, reset }))` exposes a small, deliberate API instead of the raw DOM node.

- Use imperative handles sparingly (focus, scroll, play); prefer props and state
- Callback refs can return a cleanup function in React 19

### 34. How do class lifecycle methods map to hooks?

`componentDidMount` / `componentWillUnmount` → `useEffect(() => { …; return cleanup }, [])`; `componentDidUpdate` → effects with dependencies; `shouldComponentUpdate` → `memo`; `getDerivedStateFromProps` → derive during render or reset with `key`; error boundaries still need classes (or the router's error elements).

- Effects are about synchronization, not lifecycle moments; think "what stays in sync with what"

### 35. When do you choose `useReducer` over `useState`?

When the next state depends on the previous one in several ways, many fields change together, or updates come from many places: a reducer centralizes transitions (`dispatch({ type: 'added', item })`) and is easy to test. Typed action unions make impossible actions compile errors.

- Reducer + context is a simple app-level state pattern

### 36. Composition, render props and higher-order components — which and when?

Composition with `children` / slots is the default. Render props pass a function that renders (`<List renderItem={…} />`) when the parent provides data for custom rendering. HOCs wrap a component to add behavior (`withAuth(Page)`); mostly replaced by hooks, which share logic without wrapper layers or prop name collisions.

### 37. How do you generate ids for accessibility (labels, aria) correctly?

`useId()` gives a unique, stable id per component instance that matches between server and client rendering, so `htmlFor` / `aria-describedby` / `aria-controls` work in reusable components without collisions. Don't use `Math.random()` (hydration mismatch) or a global counter.

## Related

- [React core & rendering](/roadmap/react-core) – phase 1
- [Hooks](/roadmap/hooks)
