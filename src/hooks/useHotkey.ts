import { useEffect, useEffectEvent } from 'react'

/**
 * Keyboard shortcut like "mod+k" (Ctrl on Windows / Linux, ⌘ on Mac), "shift+?", "escape".
 * Ignored while typing in inputs unless `allowInInputs` (shortcuts must never eat normal typing).
 */
export function useHotkey(combo: string, handler: (event: KeyboardEvent) => void, { enabled = true, allowInInputs = false } = {}) {
  const run = useEffectEvent(handler)

  useEffect(() => {
    if (!enabled) return
    const parts = combo.toLowerCase().split('+')
    const key = parts.at(-1)
    const isMac = /mac|iphone|ipad/i.test(navigator.userAgent)

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      if (!allowInInputs && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) return
      const wantsMod = parts.includes('mod')
      const mod = isMac ? event.metaKey : event.ctrlKey
      if (wantsMod !== mod) return
      if (parts.includes('shift') !== event.shiftKey || parts.includes('alt') !== event.altKey) return
      if (event.key.toLowerCase() !== key) return
      event.preventDefault()
      run(event)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [combo, enabled, allowInInputs])
}
