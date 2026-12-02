/*
  Dashed "+ Add certification" button with a count and a max.
  Usage:
    <AddCertificationButton onAdd={add} count={items.length} max={10} />
*/
import { HiPlus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type AddCertificationButtonProps = {
  onAdd: () => void
  label?: string
  /** How many exist now. */
  count?: number
  /** Most allowed: disabled with a note when reached. */
  max?: number
  disabled?: boolean
  className?: string
}

export function AddCertificationButton({ onAdd, label = 'Add certification', count, max, disabled = false, className }: AddCertificationButtonProps) {
  const full = max != null && count != null && count >= max
  return (
    <button
      type="button"
      onClick={onAdd}
      disabled={disabled || full}
      className={cn(
        'flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm font-medium transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
        full || disabled
          ? 'cursor-not-allowed border-slate-200 text-slate-400'
          : 'border-slate-300 text-blue-700 hover:border-blue-400 hover:bg-blue-50/50',
        className,
      )}
    >
      <HiPlus aria-hidden="true" className="size-4" />
      {full ? `Maximum of ${max} reached` : label}
      {max != null && count != null && !full && <span className="text-xs font-normal text-slate-500">({count} of {max})</span>}
    </button>
  )
}
