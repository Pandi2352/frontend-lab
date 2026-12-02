import { useEffect, useEffectEvent, type RefObject } from 'react'

/**
 * Calls `onOutside` when the pointer goes down outside the element(s): closes menus, popovers, dropdowns.
 * Uses pointerdown (mouse, touch, pen) so it fires before focus moves.
 */
export function useClickOutside(refs: RefObject<HTMLElement | null>[], onOutside: (event: PointerEvent) => void, enabled = true) {
  const handle = useEffectEvent((event: PointerEvent) => {
    const target = event.target as Node
    if (refs.every((ref) => !ref.current?.contains(target))) onOutside(event)
  })

  useEffect(() => {
    if (!enabled) return
    const listener = (event: PointerEvent) => handle(event)
    document.addEventListener('pointerdown', listener)
    return () => document.removeEventListener('pointerdown', listener)
  }, [enabled])
}
