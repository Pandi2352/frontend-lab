/*
  "Open to international opportunities" switch (yes / no), with its own label and description.
  Usage:
    <InternationalOpportunityToggle checked={value} onChange={setValue} />
*/
import { useId, useState, type ReactNode, type Ref } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type InternationalOpportunityToggleProps = {
  label?: ReactNode
  /** Small text under the label. */
  description?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  onBlur?: () => void
  /** Label before (start) or after (end) the switch. Default "end". */
  labelPosition?: 'start' | 'end'
  size?: 'sm' | 'md'
  /** "Yes" / "No" next to the switch. */
  showStateText?: boolean
  onText?: string
  offText?: string
  /** Spinner on the thumb, clicks blocked (e.g. while saving). */
  loading?: boolean
  required?: boolean
  error?: ReactNode
  helperText?: ReactNode
  /** Sent as "on" / "" in a hidden input for normal form posts. */
  name?: string
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const sizes = {
  sm: { track: 'h-5 w-9', thumb: 'size-4', move: 'translate-x-4', text: 'text-[13px]' },
  md: { track: 'h-6 w-11', thumb: 'size-5', move: 'translate-x-5', text: 'text-sm' },
}

export function InternationalOpportunityToggle({
  label = 'Open to international opportunities',
  description = 'Jobs outside your country',
  checked,
  defaultChecked = false,
  onChange,
  onBlur,
  labelPosition = 'end',
  size = 'md',
  showStateText = true,
  onText = 'Yes',
  offText = 'No',
  loading = false,
  required = false,
  error,
  helperText,
  name,
  disabled = false,
  ref,
  className,
}: InternationalOpportunityToggleProps) {
  const id = useId()
  const [inner, setInner] = useState(defaultChecked)
  const on = checked !== undefined ? checked : inner
  const s = sizes[size]
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const blocked = disabled || loading

  const toggle = () => {
    if (blocked) return
    if (checked === undefined) setInner(!on)
    onChange?.(!on)
  }

  const control = (
    <button
      ref={ref}
      id={id}
      type="button"
      role="switch"
      aria-checked={on}
      aria-busy={loading || undefined}
      aria-invalid={error ? true : undefined}
      aria-describedby={[description != null && `${id}-description`, message != null && `${id}-message`].filter(Boolean).join(' ') || undefined}
      disabled={disabled}
      onClick={toggle}
      onBlur={onBlur}
      className={cn(
        'relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
        s.track,
        on ? 'bg-blue-600' : error ? 'bg-red-300' : 'bg-slate-300',
        loading && 'cursor-wait',
      )}
    >
      <span
        aria-hidden="true"
        className={cn('flex items-center justify-center rounded-full bg-white transition-transform motion-reduce:transition-none', s.thumb, on && s.move)}
      >
        {loading ? <Spinner className="size-3 text-blue-600" /> : on && <HiCheck className="size-3 text-blue-600" />}
      </span>
    </button>
  )

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className={cn('flex items-start gap-3', labelPosition === 'start' && 'flex-row-reverse justify-between')}>
        {control}
        {(label != null || description != null) && (
          <div className="min-w-0 flex-1">
            {label != null && (
              <label htmlFor={id} className={cn('block font-medium text-slate-800', s.text, blocked ? 'cursor-not-allowed' : 'cursor-pointer')}>
                {label}
                {required && (
                  <span aria-hidden="true" className="ml-0.5 text-red-600">
                    *
                  </span>
                )}
              </label>
            )}
            {description != null && (
              <p id={`${id}-description`} className="text-[13px] leading-5 text-slate-500">
                {description}
              </p>
            )}
          </div>
        )}
        {showStateText && <span className={cn('shrink-0 text-xs font-medium', on ? 'text-blue-700' : 'text-slate-500')}>{on ? onText : offText}</span>}
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
      {name && <input type="hidden" name={name} value={on ? 'on' : ''} />}
    </div>
  )
}
