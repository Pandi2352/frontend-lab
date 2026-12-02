import { useEffect, useEffectEvent } from 'react'

type Target = Window | Document | HTMLElement | MediaQueryList | null | undefined

/**
 * Adds an event listener and always removes it. The handler can change every render
 * without re-subscribing (it always sees the latest props / state).
 */
export function useEventListener<K extends keyof WindowEventMap>(
  type: K,
  handler: (event: WindowEventMap[K]) => void,
  target: Target = typeof window === 'undefined' ? null : window,
  options?: AddEventListenerOptions,
) {
  const onEvent = useEffectEvent((event: Event) => handler(event as WindowEventMap[K]))
  const capture = options?.capture
  const passive = options?.passive

  useEffect(() => {
    if (!target) return
    const listener = (event: Event) => onEvent(event)
    target.addEventListener(type, listener, { capture, passive })
    return () => target.removeEventListener(type, listener, { capture })
  }, [type, target, capture, passive])
}
