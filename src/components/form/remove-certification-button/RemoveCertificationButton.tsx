/*
  Remove a certification: the first click asks "Remove?", the second click removes.
  Usage:
    <RemoveCertificationButton onRemove={() => remove(index)} itemName="React" />
*/
import { useEffect, useRef, useState } from 'react'
import { HiTrash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type RemoveCertificationButtonProps = {
  onRemove: () => void
  /** For screen readers: "Remove Previous job 2". */
  itemName?: string
  /** Skip the second click. */
  noConfirm?: boolean
  disabled?: boolean
  className?: string
}

export function RemoveCertificationButton({ onRemove, itemName = 'this certification', noConfirm = false, disabled = false, className }: RemoveCertificationButtonProps) {
  const [asking, setAsking] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const click = () => {
    if (noConfirm || asking) {
      clearTimeout(timer.current)
      onRemove()
      return
    }
    setAsking(true)
    // The question goes away by itself after 4 seconds.
    timer.current = setTimeout(() => setAsking(false), 4000)
  }

  return (
    <button
      type="button"
      onClick={click}
      onBlur={() => setAsking(false)}
      disabled={disabled}
      aria-label={asking ? `Confirm: remove ${itemName}` : `Remove ${itemName}`}
      className={cn(
        'inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-1.5 text-xs font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
        asking ? 'bg-red-600 text-white hover:bg-red-700' : 'text-slate-500 hover:bg-red-50 hover:text-red-700',
        className,
      )}
    >
      <HiTrash aria-hidden="true" className="size-4" />
      {asking && <span>Remove?</span>}
      <span aria-live="polite" className="sr-only">
        {asking ? 'Click again to remove' : ''}
      </span>
    </button>
  )
}
