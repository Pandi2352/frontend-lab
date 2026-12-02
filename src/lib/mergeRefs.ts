import type { Ref, RefObject } from 'react'

/** Lets one element fill several refs, e.g. an internal ref and the ref passed by the parent. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(node)
      else if (ref) (ref as RefObject<T | null>).current = node
    }
  }
}
