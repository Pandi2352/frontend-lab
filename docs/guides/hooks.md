# Hooks

The hooks every React project needs, why each one is needed, and the code. They live in `src/hooks/`: generic, no business logic, safe with the React Compiler.

Each hook solves a problem that otherwise gets copy-pasted (with bugs) into many components: missing cleanup, stale state in timers, listeners that leak, storage that throws, focus that gets lost.

## Summary

| Hook | Why every project needs it | Used for |
| --- | --- | --- |
| `useDebouncedValue` / `useDebouncedCallback` | Stops a request or heavy work on every key press | Search boxes, filters, autosave |
| `useLocalStorage` | Saved preferences without crashes in private mode or broken JSON; syncs tabs | Theme, sidebar state, table density, drafts |
| `useMediaQuery` | JS that follows the same breakpoints and OS settings as CSS | Drawer vs sidebar, reduced motion, touch |
| `useEventListener` | Listeners that are always removed and never see stale state | Resize, scroll, keydown, visibility |
| `useClickOutside` | Every popup must close when you click elsewhere | Menus, popovers, dropdowns, date pickers |
| `useDisclosure` | One clear open / close / toggle API | Dialogs, drawers, accordions |
| `useOnlineStatus` | Users must know when saves can't reach the server | Offline banner, pause autosave |
| `useCopyToClipboard` | Copy with feedback and an error when the browser blocks it | Copy buttons, share links, API keys |
| `useDocumentTitle` | Correct tab titles; screen readers announce them on navigation | Every page |
| `usePrevious` | Compare the old and new value without effects | Sort direction, number animations |
| `useControllableState` | Reusable components work controlled and uncontrolled | Inputs, selects, tabs, dialogs |
| `useFocusTrap` | Keyboard users must not tab behind a modal | Modals, drawers, full-screen menus |
| `useScrollLock` | The page behind a modal must not scroll or jump | Modals, drawers, mobile menus |
| `useQueryParams` | Filters and pages in the URL: shareable, back button works | Tables, search, tabs |
| `useInterval` / `useTimeout` | Timers that use the latest state and always clear | Polling, countdowns, OTP resend |
| `useInView` | Know when something is on screen without scroll handlers | Lazy load, infinite scroll, analytics |
| `useElementSize` | Components that react to their own size, not the window | Charts, virtual lists, truncation |
| `useHotkey` | Shortcuts that work on Mac and Windows and don't eat typing | Command palette (Ctrl/⌘+K), save |
| `useUnsavedChanges` | Don't lose a half-filled form on reload or navigation | Forms, editors, settings |
| `useIdleTimer` | Sign out or warn after inactivity | Banking, HR, admin apps; pause polling |

## Rules for writing hooks

- **Name starts with `use`** and calls hooks only at the top level (never in conditions or loops).
- **Always clean up** listeners, timers, observers and subscriptions in the effect's return.
- **Latest callback without re-subscribing:** `useEffectEvent` (React 19.2+) inside effects; a ref updated in an effect for callbacks that run later from timers.
- **Outside stores** (localStorage, media queries, online status) use `useSyncExternalStore`: no tearing, no extra renders.
- **Never read or write `ref.current` during render**, and keep render pure (React Compiler rules).
- **Return a small, stable API** (`useCallback` for functions that go into dependency arrays of other hooks).
- **No business logic** in `src/hooks/`: anything that knows about users, orders or an API belongs to a feature.

## Hooks you should not write yourself

- **`useFetch` / `useAsync` for server data:** use TanStack Query (caching, dedupe, retries, refetch, mutations).
- **Form state hooks:** use React Hook Form (validation, field arrays, performance).
- **`useMemo` / `useCallback` everywhere:** the React Compiler memoizes for you; use them only where a stable reference is required.
- **`useUpdateEffect` / `useMounted` patterns:** usually hide a design problem; derive state during render instead.

## useDebouncedValue / useDebouncedCallback

**Why:** without it, a search box sends one request per key press: slow, expensive, and answers arrive in the wrong order.

- `useDebouncedValue(search, 300)` → pass the debounced value to the query
- `useDebouncedCallback(save, 1000)` → autosave after typing stops; `cancel()` on submit

```ts src/hooks/useDebounce.ts
```

## useLocalStorage

**Why:** `localStorage` throws in private mode and when full, and `JSON.parse` throws on old data. Every direct use is a possible crash. This hook never throws, syncs between tabs and re-renders all users of the same key.

- Version keys: `app:theme:v1`, `app:table-density:v1`
- Never store tokens or personal data here (any script on the page can read it)

```ts src/hooks/useLocalStorage.ts
```

## useMediaQuery

**Why:** some decisions can't be made in CSS alone (render a drawer or a sidebar, skip an animation, touch gestures). The hook matches CSS exactly and updates live.

- `useIsDesktop()`, `usePrefersReducedMotion()`, `useIsTouch()`

```ts src/hooks/useMediaQuery.ts
```

## useEventListener

**Why:** the classic bugs are listeners never removed (memory leaks, handlers firing on unmounted pages) and handlers that see old state. This hook removes the listener on unmount and always calls the latest handler.

```ts src/hooks/useEventListener.ts
```

## useClickOutside

**Why:** every menu, popover and dropdown must close when the user clicks elsewhere. `pointerdown` covers mouse, touch and pen, and runs before focus moves.

```ts src/hooks/useClickOutside.ts
```

## useDisclosure

**Why:** one readable API instead of `const [open, setOpen] = useState(false)` plus three inline arrow functions in every dialog.

```ts src/hooks/useDisclosure.ts
```

## useOnlineStatus

**Why:** when the connection drops, saves fail silently unless the app tells the user. Show an offline banner, pause autosave, retry when back online.

```ts src/hooks/useOnlineStatus.ts
```

## useCopyToClipboard

**Why:** the clipboard API is async, needs a secure page, and can be denied. Users need "Copied" feedback and a message when it fails.

```ts src/hooks/useCopyToClipboard.ts
```

## useDocumentTitle

**Why:** a single-page app keeps the same tab title unless you set it. Correct titles help users with many tabs, browser history and screen readers (the title is announced after navigation).

```ts src/hooks/useDocumentTitle.ts
```

## usePrevious

**Why:** comparing old and new values (sort direction arrows, "price went up") is common. The usual ref version reads a ref during render, which breaks with the React Compiler; this one uses state.

```ts src/hooks/usePrevious.ts
```

## useControllableState

**Why:** every reusable component should work both ways: the parent controls it (`value` + `onChange`) or it manages itself (`defaultValue`). One hook gives one code path for both.

```ts src/hooks/useControllableState.ts
```

## useFocusTrap

**Why:** if focus can Tab behind an open modal, keyboard and screen reader users are lost on a page they can't see. Focus must stay inside and return to the opener on close (WCAG 2.4.3).

```ts src/hooks/useFocusTrap.ts
```

## useScrollLock

**Why:** without it the page behind a modal scrolls under the user's finger, and removing the scrollbar makes the layout jump. Counts nested locks so closing an inner modal doesn't unlock the outer one.

```ts src/hooks/useScrollLock.ts
```

## useQueryParams

**Why:** filters, search, sort, page and active tab kept only in `useState` are lost on reload and can't be shared. In the URL they survive reloads, links can be shared, and the back button works.

```ts src/hooks/useQueryParams.ts
```

## useInterval / useTimeout

**Why:** `setInterval` inside `useEffect` easily captures old state (the counter that stays at 1) or keeps running after unmount. These always use the latest callback and always clear; `null` pauses.

- Polling a job status, OTP "resend in 30 s", session countdown

```ts src/hooks/useInterval.ts
```

## useInView

**Why:** scroll listeners run on every pixel and slow pages down. IntersectionObserver tells you when an element appears, at almost no cost.

- Load the next page when the last row appears; lazy-load heavy widgets; count impressions

```ts src/hooks/useInView.ts
```

## useElementSize

**Why:** reusable components live in sidebars, cards and modals, so the window size says little. Charts and virtual lists need their own width and height.

```ts src/hooks/useElementSize.ts
```

## useHotkey

**Why:** power users expect shortcuts (Ctrl/⌘+K, Escape). They must use ⌘ on Mac and Ctrl elsewhere, and must not fire while the user types in a field.

```ts src/hooks/useHotkey.ts
```

## useUnsavedChanges

**Why:** losing a long form to an accidental reload or link click is one of the most frustrating bugs. This warns on tab close / reload and blocks in-app navigation so you can ask "Leave without saving?".

```ts src/hooks/useUnsavedChanges.ts
```

## useIdleTimer

**Why:** apps with sensitive data (banking, HR, admin) must sign out or warn after inactivity, and any app can pause polling when nobody is looking.

```ts src/hooks/useIdleTimer.ts
```

## Related

- [React core & rendering](/roadmap/react-core) – phase 1: effects and refs in depth
- [Coding conventions](/roadmap/coding-conventions) – code style
- [UI components](/roadmap/ui-components) – where the hooks are used
