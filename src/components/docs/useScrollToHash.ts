import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** After navigating to /page#section (search, related links), scroll that section into view. */
export function useScrollToHash(ready: unknown) {
  const { hash } = useLocation()
  useEffect(() => {
    if (!hash) return
    const element = document.getElementById(decodeURIComponent(hash.slice(1)))
    element?.scrollIntoView({ block: 'start' })
  }, [hash, ready])
}
