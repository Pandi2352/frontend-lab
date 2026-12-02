import { useCallback, useEffect, useRef, useState } from 'react'

/** copy(text) with a "Copied" state that resets, and an error state when the browser blocks it. */
export function useCopyToClipboard(resetAfter = 2000) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const copy = useCallback(
    async (text: string) => {
      clearTimeout(timer.current)
      try {
        await navigator.clipboard.writeText(text)
        setStatus('copied')
      } catch {
        setStatus('error') // insecure page (http) or permission denied
      }
      timer.current = setTimeout(() => setStatus('idle'), resetAfter)
    },
    [resetAfter],
  )

  return { copy, status, copied: status === 'copied' }
}
