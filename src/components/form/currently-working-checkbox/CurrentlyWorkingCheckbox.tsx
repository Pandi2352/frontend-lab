/*
  "I currently work here" checkbox. When checked, the last working date is not needed.
  Usage:
    <CurrentlyWorkingCheckbox checked={current} onChange={setCurrent} />
*/
import { useId, type Ref } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type CurrentlyWorkingCheckboxProps = {
  checked?: boolean
  onChange?: (checked: boolean) => void
  onBlur?: () => void
  label?: string
  /** Small text under the label. Default explains the effect. */
  description?: string
  disabled?: boolean
  name?: string
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function CurrentlyWorkingCheckbox({
  checked = false,
  onChange,
  onBlur,
  label = 'I currently work here',
  description = 'No last working date needed',
  disabled = false,
  name,
  ref,
  className,
}: CurrentlyWorkingCheckboxProps) {
  const id = useId()
  return (
    <div className={cn('flex items-start gap-2.5', className)}>
      <span className="relative mt-px inline-flex size-[18px] shrink-0">
        <input
          ref={ref}
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange?.(event.target.checked)}
          onBlur={onBlur}
          disabled={disabled}
          aria-describedby={`${id}-description`}
          className={cn(
            'peer size-full cursor-pointer appearance-none rounded border border-slate-400 bg-white transition-colors hover:border-slate-500',
            'checked:border-blue-600 checked:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
        />
        <HiCheck aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block" />
      </span>
      <label htmlFor={id} className={cn('min-w-0', disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')}>
        <span className="block text-sm leading-[18px] font-medium text-slate-800">{label}</span>
        <span id={`${id}-description`} className="block text-[13px] leading-5 text-slate-500">
          {description}
        </span>
      </label>
    </div>
  )
}
