/*
  Dashed full-width "+ Add …" button for repeatable sections. Shows how many are used and stops at the max.
  Usage:
    <AddExperienceButton onAdd={() => append(empty)} count={fields.length} max={3} label="Add previous job" />
*/
import { HiPlus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type AddExperienceButtonProps = {
  onAdd: () => void
  label?: string
  /** How many exist now. */
  count?: number
  /** Most allowed: disabled with a note when reached. */
  max?: number
  disabled?: boolean
  className?: string
}

export function AddExperienceButton({ onAdd, label = 'Add experience', count, max, disabled = false, className }: AddExperienceButtonProps) {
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
