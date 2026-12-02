# State management

Put each piece of state in the right place.

## Kinds of state
- UI state
  - Open / closed, selected tab: keep it local
- Server state
  - Data from the API belongs to a query cache, not a global store
- URL state
  - Filters, tabs, page, search: shareable and survives reload
- Form state
  - Owned by the form library
- Shared client state
  - Cart, theme, user preferences: a small global store

## Tools
- React only
  - useState / useReducer + context for small apps
- Zustand
  - Stores, selectors, slices, persist middleware
- Redux Toolkit
  - When a big team needs strict patterns and devtools
- Atomic state
  - Jotai / signals ideas for fine-grained updates
- Outside stores
  - useSyncExternalStore to read any store safely

## Performance
- Context re-renders
  - Split contexts, memoize values, use selectors
- Selectors
  - Subscribe to the smallest slice, shallow compare
- Data shape
  - Normalize nested data (by id)

## Persistence & sync
- Browser storage
  - localStorage / sessionStorage with versioned keys and migrations
- Large or offline data
  - IndexedDB (idb / Dexie)
- Tabs
  - Sync with the storage event or BroadcastChannel

## Build
- Cart
  - Zustand, persisted, synced between tabs
- Product list
  - All filters, sort and page in the URL

## Related
- [Decisions](/roadmap/decisions)
- [Hooks](/roadmap/hooks)
- [API integration](/roadmap/api-integration)
