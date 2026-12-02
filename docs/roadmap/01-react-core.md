# React core & rendering

How React really works, so bugs and slow renders make sense.

## Rendering model
- Render vs commit phase
  - Render = calling your components (pure, can run many times)
  - Commit = React updating the DOM, then running effects
- What triggers a re-render
  - Own state change, parent re-render, context value change
  - Props alone don't trigger it; the parent rendering does
- Reconciliation and keys
  - Same type + same key = same component instance (state kept)
  - Stable ids as keys; index keys break reorder / delete
  - Change the key to reset a component on purpose
- State snapshots and batching
  - State inside a render is a fixed snapshot
  - Several setState calls are batched into one render
  - Updater functions `setCount(c => c + 1)` for updates based on the previous value
- Immutability
  - Never mutate state objects / arrays; create new ones
  - Why mutation causes stale UI and broken memoization
- Derived state
  - Compute values during render instead of storing them
  - No "sync state with effect" (extra render, bugs)
- StrictMode
  - Double render and double effect in dev
  - What it catches: impure renders, missing cleanup

## Hooks in depth
- useState vs useReducer
  - Reducer when the next state depends on many rules or actions
  - Lazy initial state for expensive setup
- useEffect
  - Only for syncing with outside systems (DOM APIs, subscriptions, timers)
  - Cleanup runs before every re-run and on unmount
  - Not for data transforms or reacting to user events
- Race conditions in effects
  - Ignore flag or AbortController for fetches
  - Latest request wins
- useRef
  - Values that don't cause renders (timers, previous values)
  - DOM refs and callback refs; ref cleanup functions
  - Don't read / write ref.current during render
- useLayoutEffect
  - Measure layout before the browser paints (tooltips, auto-size)
  - Blocks paint, use rarely
- Newer hooks
  - useId for accessible ids
  - useSyncExternalStore for outside stores
  - useTransition / useDeferredValue for slow updates
- Custom hooks
  - Rules of hooks and naming (`use…`)
  - Return a small, stable API; hide implementation details
  - Share logic, not state

## React 19
- Actions
  - Async functions in transitions, pending state for free
  - useActionState for form results, useFormStatus for submit buttons
- useOptimistic
  - Show the result at once, roll back on failure
- use()
  - Read promises (with Suspense) and context conditionally
- Refs
  - `ref` as a normal prop (no forwardRef)
  - Cleanup function returned from ref callbacks
- Document metadata
  - `<title>` and `<meta>` rendered from components
- React Compiler
  - Automatic memoization, fewer useMemo / useCallback
  - Its lint rules: purity, refs, immutability, and how to fix them

## Composition
- Children and slots
  - Pass elements instead of many config props
  - Avoids prop drilling and re-renders
- Where state lives
  - Colocate state with its user, lift only when shared
- Context
  - For rarely changing app-wide values (theme, user, locale)
  - Split contexts and keep the value stable
- Portals
  - Overlays outside overflow / z-index traps, events still bubble in React
- Error boundaries
  - Catch render errors per area with a fallback and retry
  - Don't catch event handler or async errors (handle those yourself)
- Suspense and lazy()
  - Code splitting, loading boundaries, nested fallbacks

## Build
- A modal, tabs and a filterable list using only React
  - No libraries; focus on state placement and effects
- Bug hunt
  - Create and fix: stale closure, missing cleanup, index keys, effect loop, mutated state

## Related
- [Hooks](/roadmap/hooks)
- [Coding conventions](/roadmap/coding-conventions)
