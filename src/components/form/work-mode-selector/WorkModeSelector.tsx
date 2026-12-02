/*
  Segmented control for the work mode: On-site, Hybrid, Remote. One choice, works like radios.
  Usage:
    <WorkModeSelector value={mode} onChange={setMode} />
    <WorkModeSelector options={[{ value: 'day', label: 'Day shift' }, { value: 'night', label: 'Night shift' }]} label="Shift" />
*/
import { useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiBuildingOffice2, HiArrowsRightLeft, HiHome } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type WorkModeOption = { value: string; label: string; icon?: ReactNode; disabled?: boolean }

const defaultOptions: WorkModeOption[] = [
  { value: 'onsite', label: 'On-site', icon: <HiBuildingOffice2 /> },
  { value: 'hybrid', label: 'Hybrid', icon: <HiArrowsRightLeft /> },
  { value: 'remote', label: 'Remote', icon: <HiHome /> },
]

export type WorkModeSelectorProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  options?: WorkModeOption[]
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string) => void
  onBlur?: () => void
  size?: 'sm' | 'md'
  /** Stretch to the full width, segments share it. Default true. */
  fullWidth?: boolean
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

export function WorkModeSelector({
  label = 'Work mode',
  required = false,
  optional = false,
  helperText,
  error,
  options = defaultOptions,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  size = 'md',
  fullWidth = true,
  disabled = false,
  ref,
  className,
}: WorkModeSelectorProps) {
  const labelId = useId()
  const messageId = useId()
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  const tabStop = Math.max(0, options.findIndex((option) => option.value === current))
  const message = error ? (error === true ? null : error) : (helperText ?? null)

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next)
    if (next !== current) onChange?.(next)
  }

  // Arrow keys move and pick, like a radio group.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    for (let step = 1; step <= options.length; step++) {
      const next = (index + delta * step + options.length) % options.length
      if (!options[next].disabled) {
        buttons.current[next]?.focus()
        select(options[next].value)
        return
      }
    }
  }

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-1.5', className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
      }}
    >
      <span id={labelId} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </span>

      <div
        role="radiogroup"
        aria-labelledby={labelId}
        aria-describedby={message != null ? messageId : undefined}
        aria-invalid={error ? true : undefined}
        className={cn(
          'inline-flex gap-1 rounded-lg border bg-slate-100 p-1',
          fullWidth ? 'flex w-full' : 'w-fit',
          error ? 'border-red-600' : 'border-slate-200',
        )}
      >
        {options.map((option, index) => {
          const checked = option.value === current
          const optionDisabled = disabled || option.disabled
          return (
            <button
              key={option.value}
              ref={(node) => {
                buttons.current[index] = node
                if (index === tabStop) {
                  if (typeof ref === 'function') ref(node)
                  else if (ref) ref.current = node
                }
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={index === tabStop ? 0 : -1}
              disabled={optionDisabled}
              onClick={() => select(option.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                "inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium whitespace-nowrap transition-colors [&_svg]:size-4",
                'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
                size === 'sm' ? 'h-7 px-2.5 text-xs' : 'h-8 px-3 text-sm',
                checked ? 'border border-slate-200 bg-white text-blue-700' : 'text-slate-600 hover:text-slate-900',
              )}
            >
              {option.icon != null && <span aria-hidden="true" className="inline-flex">{option.icon}</span>}
              {option.label}
            </button>
          )
        })}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
