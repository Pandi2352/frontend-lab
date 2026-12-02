import { useEffect, useEffectEvent, useState } from 'react'

const activity = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'touchstart', 'visibilitychange'] as const

/**
 * Detects no user activity for `timeout` ms: warn then sign out (banking, admin, HR apps),
 * pause polling, mark "away". Calls onIdle once per idle period.
 */
export function useIdleTimer(timeout: number, onIdle: () => void, enabled = true) {
  const [idle, setIdle] = useState(false)
  const fireIdle = useEffectEvent(onIdle)

  useEffect(() => {
    if (!enabled) return
    let timer: ReturnType<typeof setTimeout>
    const reset = () => {
      clearTimeout(timer)
      setIdle(false)
      timer = setTimeout(() => {
        setIdle(true)
        fireIdle()
      }, timeout)
    }
    reset()
    activity.forEach((type) => window.addEventListener(type, reset, { passive: true }))
    return () => {
      clearTimeout(timer)
      activity.forEach((type) => window.removeEventListener(type, reset))
    }
  }, [timeout, enabled])

  return idle
}
