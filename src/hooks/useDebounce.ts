import { useEffect, useRef, useState } from 'react'

/** The value, updated only after it stopped changing for `delay` ms (search boxes, filters). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}

/** A function that runs only after calls stopped for `delay` ms (autosave, resize work). Has cancel(). */
export function useDebouncedCallback<A extends unknown[]>(callback: (...args: A) => void, delay = 300) {
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  // Latest callback, so the delayed call never uses stale props / state.
  const latest = useRef(callback)
  useEffect(() => {
    latest.current = callback
  })

  useEffect(() => () => clearTimeout(timer.current), [])

  const debounced = (...args: A) => {
    clearTimeout(timer.current)
    timer.current = setTimeout(() => latest.current(...args), delay)
  }
  debounced.cancel = () => clearTimeout(timer.current)
  return debounced
}
