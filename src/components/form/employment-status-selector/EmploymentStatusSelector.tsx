/*
  Current employment status as cards: Employed, Self-employed, Not working, Fresher, Student.
  Usage:
    <EmploymentStatusSelector value={status} onChange={setStatus} />
*/
import { useId, useState, type FocusEvent, type ReactNode, type Ref } from 'react'
import { HiAcademicCap, HiBriefcase, HiCheckCircle, HiMagnifyingGlass, HiRocketLaunch, HiSparkles } from 'react-icons/hi2'
import { IconAddon, type IconAddonColor } from '@/components/ui/icon-addon'
import { cn } from '@/lib/cn'

export type EmploymentStatusOption = { value: string; label: string; description: string; icon: ReactNode; color: IconAddonColor }

const defaultOptions: EmploymentStatusOption[] = [
  { value: 'employed', label: 'Employed', description: 'Working for a company', icon: <HiBriefcase />, color: 'blue' },
  { value: 'self-employed', label: 'Self-employed', description: 'Own business or freelance', icon: <HiRocketLaunch />, color: 'violet' },
  { value: 'not-working', label: 'Not working', description: 'Looking for a job', icon: <HiMagnifyingGlass />, color: 'amber' },
  { value: 'fresher', label: 'Fresher', description: 'No work experience yet', icon: <HiSparkles />, color: 'green' },
  { value: 'student', label: 'Student', description: 'Still studying', icon: <HiAcademicCap />, color: 'slate' },
]

export type EmploymentStatusSelectorProps = {
  label?: ReactNode
  required?: boolean
  helperText?: ReactNode
  error?: ReactNode
  options?: EmploymentStatusOption[]
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string) => void
  onBlur?: () => void
  name?: string
  disabled?: boolean
  /** Ref to the picked (or first) radio, for React Hook Form focus. */
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function EmploymentStatusSelector({
  label = 'Employment status',
  required = false,
  helperText,
  error,
  options = defaultOptions,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  name,
  disabled = false,
  ref,
  className,
}: EmploymentStatusSelectorProps) {
  const autoId = useId()
  const messageId = `${autoId}-message`
  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  const focusIndex = Math.max(0, options.findIndex((option) => option.value === current))
  const message = error ? (error === true ? null : error) : (helperText ?? null)

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
  }

  return (
    <fieldset
      disabled={disabled}
      onBlur={(event: FocusEvent<HTMLFieldSetElement>) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
      }}
      aria-describedby={message != null ? messageId : undefined}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      <legend className="mb-2 text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
      </legend>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        {options.map((option, index) => {
          const checked = current === option.value
          return (
            <label
              key={option.value}
              className={cn(
                'relative flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600',
                checked ? 'border-blue-600 bg-blue-50/60' : error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 hover:bg-slate-50',
                disabled && 'cursor-not-allowed opacity-60',
              )}
            >
              <input
                ref={index === focusIndex ? ref : undefined}
                type="radio"
                name={name ?? autoId}
                value={option.value}
                checked={checked}
                onChange={() => select(option.value)}
                required={required}
                aria-invalid={error ? true : undefined}
                className="sr-only"
              />
              <IconAddon icon={option.icon} color={option.color} variant={checked ? 'solid' : 'soft'} size="sm" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium text-slate-900">{option.label}</span>
                <span className="block text-xs text-slate-500">{option.description}</span>
              </span>
              <HiCheckCircle aria-hidden="true" className={cn('size-5 shrink-0 text-blue-600', checked ? 'opacity-100' : 'opacity-0')} />
            </label>
          )
        })}
      </div>

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </fieldset>
  )
}
