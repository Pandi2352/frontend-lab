import { useEffect } from 'react'

let locks = 0
let saved = { overflow: '', paddingRight: '' }

/**
 * Stops the page behind a modal / drawer from scrolling. Counts nested locks (modal on a drawer)
 * and keeps the layout from jumping by padding for the removed scrollbar.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    const body = document.body
    if (locks === 0) {
      saved = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      body.style.overflow = 'hidden'
      if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
    }
    locks++
    return () => {
      locks--
      if (locks === 0) Object.assign(body.style, saved)
    }
  }, [active])
}
