/*
  Pick a rating: stars, circles or bars. Hover previews, click the same value again to clear.
  Usage:
    <RatingSelector label="Communication" value={rating} onChange={setRating} />
    <RatingSelector icon="bar" max={4} labels={['Basic', 'Good', 'Very good', 'Excellent']} />
*/
import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiStar } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type RatingSelectorProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: number | null
  onChange?: (value: number | null) => void
  onBlur?: () => void
  /** Default 5. */
  max?: number
  /** Text for each value, e.g. ["Poor", …, "Excellent"]. */
  labels?: string[]
  icon?: 'star' | 'circle' | 'bar'
  size?: 'sm' | 'md' | 'lg'
  /** Clicking the current value clears it. Default true. */
  allowClear?: boolean
  readOnly?: boolean
  disabled?: boolean
  ref?: Ref<HTMLDivElement>
  className?: string
}

const defaultLabels = ['Basic', 'Fair', 'Good', 'Very good', 'Excellent']
const sizes = { sm: 'size-5', md: 'size-6', lg: 'size-8' }

export function RatingSelector({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  value = null,
  onChange,
  onBlur,
  max = 5,
  labels = defaultLabels,
  icon = 'star',
  size = 'md',
  allowClear = true,
  readOnly = false,
  disabled = false,
  ref,
  className,
}: RatingSelectorProps) {
  const id = useId()
  const [hover, setHover] = useState<number | null>(null)
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const shown = hover ?? value ?? 0
  const interactive = !readOnly && !disabled
  const text = shown ? labels[shown - 1] : null
  const message = error ? (error === true ? null : error) : (helperText ?? null)

  const pick = (n: number) => {
    if (!interactive) return
    onChange?.(allowClear && n === value ? null : n)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }
    let next: number | null = null
    if (event.key in keys) next = Math.min(max, Math.max(1, (value ?? 0) + keys[event.key]))
    else if (event.key === 'Home') next = 1
    else if (event.key === 'End') next = max
    else if (/^[1-9]$/.test(event.key) && Number(event.key) <= max) next = Number(event.key)
    else if ((event.key === 'Delete' || event.key === 'Backspace') && allowClear) {
      event.preventDefault()
      return onChange?.(null)
    }
    if (next == null || !interactive) return
    event.preventDefault()
    onChange?.(next)
    buttons.current[next - 1]?.focus()
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label != null && (
        <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </span>
      )}
      <div className="flex items-center gap-3">
        <div
          ref={ref}
          role="radiogroup"
          aria-labelledby={label != null ? `${id}-label` : undefined}
          aria-describedby={message != null ? `${id}-message` : undefined}
          aria-invalid={error ? true : undefined}
          aria-readonly={readOnly || undefined}
          onMouseLeave={() => setHover(null)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
          }}
          className={cn('flex items-center', icon === 'bar' ? 'gap-1' : 'gap-0.5')}
        >
          {Array.from({ length: max }, (_, i) => {
            const n = i + 1
            const filled = n <= shown
            return (
              <button
                key={n}
                ref={(node) => {
                  buttons.current[i] = node
                }}
                type="button"
                role="radio"
                aria-checked={value === n}
                aria-label={`${n} of ${max}${labels[i] ? `, ${labels[i]}` : ''}`}
                tabIndex={(value ?? 1) === n ? 0 : -1}
                disabled={disabled}
                onClick={() => pick(n)}
                onMouseEnter={() => interactive && setHover(n)}
                onKeyDown={handleKeyDown}
                className={cn(
                  'rounded transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600',
                  interactive ? 'cursor-pointer' : 'cursor-default',
                  disabled && 'opacity-50',
                )}
              >
                {icon === 'star' && <HiStar aria-hidden="true" className={cn(sizes[size], filled ? 'text-amber-400' : 'text-slate-300')} />}
                {icon === 'circle' && <span aria-hidden="true" className={cn('block rounded-full', { sm: 'size-3.5', md: 'size-4', lg: 'size-5' }[size], filled ? 'bg-blue-600' : 'bg-slate-200')} />}
                {icon === 'bar' && <span aria-hidden="true" className={cn('block rounded-sm', { sm: 'h-2 w-5', md: 'h-2.5 w-7', lg: 'h-3 w-9' }[size], filled ? 'bg-blue-600' : 'bg-slate-200')} />}
              </button>
            )
          })}
        </div>
        <span className={cn('min-w-20 text-[13px]', text ? 'font-medium text-slate-700' : 'text-slate-400')}>{text ?? 'Not rated'}</span>
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
