import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

type Params = Record<string, string | number | boolean | null | undefined>

/**
 * Filters, search, sort, page and tab kept in the URL: shareable links, back button works, reload keeps state.
 * Missing values fall back to the defaults; empty / default values are removed from the URL.
 */
export function useQueryParams<T extends Params>(defaults: T) {
  const [searchParams, setSearchParams] = useSearchParams()

  const params = { ...defaults } as T
  for (const key of Object.keys(defaults) as (keyof T & string)[]) {
    const raw = searchParams.get(key)
    if (raw == null) continue
    const fallback = defaults[key]
    params[key] = (typeof fallback === 'number' ? Number(raw) : typeof fallback === 'boolean' ? raw === 'true' : raw) as T[typeof key]
  }

  const setParams = useCallback(
    (patch: Partial<T>, options?: { replace?: boolean }) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(patch)) {
            if (value == null || value === '' || value === defaults[key]) next.delete(key)
            else next.set(key, String(value))
          }
          return next
        },
        { replace: options?.replace ?? true },
      )
    },
    [setSearchParams, defaults],
  )

  return [params, setParams] as const
}
