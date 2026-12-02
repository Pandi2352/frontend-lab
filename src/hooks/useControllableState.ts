import { useCallback, useState } from 'react'

/**
 * Lets a component be controlled (value + onChange) or uncontrolled (defaultValue) with one code path.
 * Every reusable input / select / tabs / dialog needs this.
 */
export function useControllableState<T>({ value, defaultValue, onChange }: { value?: T; defaultValue: T; onChange?: (value: T) => void }) {
  const [inner, setInner] = useState(defaultValue)
  const controlled = value !== undefined
  const current = controlled ? value : inner

  const setValue = useCallback(
    (next: T) => {
      if (!controlled) setInner(next)
      onChange?.(next)
    },
    [controlled, onChange],
  )

  return [current, setValue] as const
}
