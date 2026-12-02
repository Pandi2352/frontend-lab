import { useCallback, useSyncExternalStore } from 'react'

/*
  State saved in localStorage: survives reloads, syncs between tabs, never throws
  (private mode, full storage, broken JSON all fall back to the initial value).
  Version the key ("app:theme:v1") so a new shape never reads old data.
*/
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function subscribe(listener: () => void) {
  listeners.add(listener)
  window.addEventListener('storage', listener) // other tabs
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  // The raw string is the snapshot (stable between renders); parse it after.
  const raw = useSyncExternalStore(subscribe, () => read(key), () => null)

  let value = initialValue
  if (raw != null) {
    try {
      value = JSON.parse(raw) as T
    } catch {
      value = initialValue
    }
  }

  const setValue = useCallback(
    (next: T | ((previous: T) => T)) => {
      const current = read(key)
      const previous = current == null ? initialValue : (JSON.parse(current) as T)
      const resolved = typeof next === 'function' ? (next as (p: T) => T)(previous) : next
      try {
        localStorage.setItem(key, JSON.stringify(resolved))
      } catch {
        // storage full / blocked: nothing saved
      }
      notify()
    },
    [key, initialValue],
  )

  const remove = useCallback(() => {
    try {
      localStorage.removeItem(key)
    } catch {
      // ignore
    }
    notify()
  }, [key])

  return [value, setValue, remove] as const
}
