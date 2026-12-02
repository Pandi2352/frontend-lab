import { useEffect, useEffectEvent } from 'react'

/** Runs the callback every `delay` ms; null pauses it. Always uses the latest callback (no stale state). */
export function useInterval(callback: () => void, delay: number | null) {
  const tick = useEffectEvent(callback)
  useEffect(() => {
    if (delay == null) return
    const id = setInterval(() => tick(), delay)
    return () => clearInterval(id)
  }, [delay])
}

/** Runs the callback once after `delay` ms; null cancels it. */
export function useTimeout(callback: () => void, delay: number | null) {
  const fire = useEffectEvent(callback)
  useEffect(() => {
    if (delay == null) return
    const id = setTimeout(() => fire(), delay)
    return () => clearTimeout(id)
  }, [delay])
}
