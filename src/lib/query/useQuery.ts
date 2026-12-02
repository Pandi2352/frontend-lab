/*
  Small server-state hook (what TanStack Query does, in miniature) – the lab only uses react-router-dom + react-icons.
  - One cache entry per key, shared by every component that asks for it (one request, not one per component)
  - staleTime: fresh data is reused without a request
  - keepPreviousData: while page 2 loads, page 1 stays on screen (no flash of an empty table)
  - Switching keys aborts the old request (AbortSignal passed to the query function)
  - invalidateQueries(prefix) after a change refetches every matching query that is on screen
*/
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'

type Entry = {
  data?: unknown
  error?: unknown
  /** ms timestamp of the last success. */
  updatedAt: number
  fetching: boolean
  /** Invalidated: refetch even if fresh or failed. */
  stale: boolean
  controller?: AbortController
}

const cache = new Map<string, Entry>()
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
const update = (key: string, patch: Partial<Entry>) => {
  cache.set(key, { updatedAt: 0, fetching: false, stale: false, ...cache.get(key), ...patch })
  notify()
}

function ensureFetched<T>(key: string, queryFn: (signal: AbortSignal) => Promise<T>, staleTime: number) {
  const entry = cache.get(key)
  if (entry?.fetching) return
  if (entry && !entry.stale) {
    // A failed query waits for "Try again" (invalidate) instead of retrying in a loop.
    if (entry.error !== undefined) return
    if (entry.data !== undefined && Date.now() - entry.updatedAt < staleTime) return
  }
  const controller = new AbortController()
  update(key, { fetching: true, stale: false, controller })
  queryFn(controller.signal).then(
    (data) => update(key, { data, error: undefined, updatedAt: Date.now(), fetching: false, controller: undefined }),
    (error: unknown) => {
      // Aborted (key changed / left the page): not an error; fetch again next time it is shown.
      if (controller.signal.aborted) update(key, { fetching: false, controller: undefined, stale: true })
      else update(key, { error, fetching: false, controller: undefined })
    },
  )
}

/** Marks every query whose key starts with `prefix` as stale; visible ones refetch at once. */
export function invalidateQueries(prefix: string) {
  for (const [key, entry] of cache) if (key.startsWith(prefix)) cache.set(key, { ...entry, stale: true })
  notify()
}

/** Changes cached data directly (optimistic updates). Returns the old value for rollback. */
export function setQueryData<T>(key: string, updater: (old: T | undefined) => T | undefined) {
  const old = cache.get(key)?.data as T | undefined
  update(key, { data: updater(old) })
  return old
}

export type QueryResult<T> = {
  data: T | undefined
  error: unknown
  /** No data yet and loading (show skeletons). */
  isLoading: boolean
  /** Any request running (show a subtle progress bar). */
  isFetching: boolean
  /** Showing the previous key's data while the new key loads. */
  isPlaceholder: boolean
  refetch: () => void
}

export function useQuery<T>({
  key,
  queryFn,
  staleTime = 30_000,
  keepPreviousData = true,
  enabled = true,
}: {
  key: string
  queryFn: (signal: AbortSignal) => Promise<T>
  staleTime?: number
  keepPreviousData?: boolean
  enabled?: boolean
}): QueryResult<T> {
  const entry = useSyncExternalStore(
    subscribe,
    () => cache.get(key),
    () => undefined,
  )
  const run = useEffectEvent(() => ensureFetched(key, queryFn, staleTime))

  // Fetch when the key changes, when the entry becomes stale (invalidated) and on mount.
  useEffect(() => {
    if (enabled) run()
  }, [key, enabled, entry?.stale, entry?.fetching])

  // Leaving a key aborts its request if nothing finished yet.
  useEffect(
    () => () => {
      const current = cache.get(key)
      if (current?.fetching && current.data === undefined) current.controller?.abort()
    },
    [key],
  )

  // Remember the last data we showed, for keepPreviousData (state updated during render, no refs).
  const [last, setLast] = useState<{ key: string; data: T } | undefined>()
  if (entry?.data !== undefined && last?.data !== entry.data) setLast({ key, data: entry.data as T })

  const own = entry?.data as T | undefined
  const placeholder = own === undefined && keepPreviousData && last !== undefined && last.key !== key
  const data = own ?? (placeholder ? last?.data : undefined)

  return {
    data,
    error: entry?.error,
    isLoading: data === undefined && (entry?.fetching ?? enabled),
    isFetching: entry?.fetching ?? false,
    isPlaceholder: placeholder,
    refetch: () => invalidateQueries(key),
  }
}
