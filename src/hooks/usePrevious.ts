import { useState } from 'react'

/**
 * The value from the previous render where it was different (compare old vs new: direction of a sort,
 * animate a number up / down). Uses state, not a ref read during render, so it is safe with the React Compiler.
 */
export function usePrevious<T>(value: T): T | undefined {
  const [state, setState] = useState<{ current: T; previous: T | undefined }>({ current: value, previous: undefined })
  if (!Object.is(state.current, value)) setState({ current: value, previous: state.current })
  return Object.is(state.current, value) ? state.previous : state.current
}
