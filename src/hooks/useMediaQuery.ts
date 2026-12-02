import { useSyncExternalStore } from 'react'

/** True while the CSS media query matches. Updates live (resize, rotate, OS settings). */
export function useMediaQuery(query: string, serverValue = false) {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query)
      list.addEventListener('change', onChange)
      return () => list.removeEventListener('change', onChange)
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  )
}

/** Same breakpoints as Tailwind (md = 48rem, lg = 64rem). */
export const useIsDesktop = () => useMediaQuery('(min-width: 64rem)')
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)')
export const useIsTouch = () => useMediaQuery('(pointer: coarse)')
