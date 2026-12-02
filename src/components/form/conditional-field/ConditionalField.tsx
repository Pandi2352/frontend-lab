/*
  Shows its fields only when a condition is true. Can clear their values when they hide,
  so hidden answers are not sent.
  Usage:
    <ConditionalField when={willingToTravel} onHide={() => setValue('travelPercent', 0)}>
      <TravelPercentageInput … />
    </ConditionalField>
*/
import { useEffect, useRef, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ConditionalFieldProps = {
  when: boolean
  children: ReactNode
  /** Called when the fields hide (e.g. to clear their values). */
  onHide?: () => void
  /** Line on the left to show the fields belong to the question above. Default true. */
  indent?: boolean
  /** Screen readers hear this when the fields appear, e.g. "Travel percentage added". */
  announce?: string
  className?: string
}

export function ConditionalField({ when, children, onHide, indent = true, announce, className }: ConditionalFieldProps) {
  // onHide in a ref: only a change of `when` should call it.
  const hideRef = useRef(onHide)
  useEffect(() => {
    hideRef.current = onHide
  })
  const wasShown = useRef(when)
  useEffect(() => {
    if (wasShown.current && !when) hideRef.current?.()
    wasShown.current = when
  }, [when])

  return (
    <>
      {when && <div className={cn('grid gap-4 sm:grid-cols-2', indent && 'border-l-2 border-blue-200 pl-4', className)}>{children}</div>}
      {announce && (
        <span aria-live="polite" className="sr-only">
          {when ? announce : ''}
        </span>
      )}
    </>
  )
}
