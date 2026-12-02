import { useEffect, useState, type RefObject } from 'react'

/**
 * True when the element is on screen (IntersectionObserver): lazy-load images / widgets,
 * infinite scroll ("load more" when the last row appears), animate on view, analytics impressions.
 */
export function useInView(ref: RefObject<Element | null>, { rootMargin = '0px', threshold = 0, once = false } = {}) {
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting)
        if (entry.isIntersecting && once) observer.disconnect()
      },
      { rootMargin, threshold },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, rootMargin, threshold, once])

  return inView
}
