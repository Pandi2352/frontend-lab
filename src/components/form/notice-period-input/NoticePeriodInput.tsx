/*
  Custom notice period: a number and a unit (days / weeks / months), with the length in days.
  Value: { amount, unit } (amount can be null).
  Usage:
    <NoticePeriodInput value={notice} onChange={setNotice} />
*/
import { useId, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'
import { noticeDays, type NoticePeriodValue, type NoticeUnit } from './noticeDays'

export type NoticePeriodInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: NoticePeriodValue
  onChange?: (value: NoticePeriodValue) => void
  onBlur?: () => void
  /** Most days allowed (shown as an error). Default 180. */
  maxDays?: number
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

const units: { value: NoticeUnit; label: string; max: number }[] = [
  { value: 'days', label: 'Days', max: 365 },
  { value: 'weeks', label: 'Weeks', max: 52 },
  { value: 'months', label: 'Months', max: 12 },
]

export function NoticePeriodInput({
  label = 'Notice period',
  required = false,
  optional = false,
  helperText,
  error,
  value = { amount: null, unit: 'days' },
  onChange,
  onBlur,
  maxDays = 180,
  disabled = false,
  ref,
  className,
}: NoticePeriodInputProps) {
  const id = useId()
  const days = noticeDays(value)
  const tooLong = days != null && days > maxDays
  const ownError = tooLong ? `That is ${days} days; most companies allow up to ${maxDays}` : null
  const message = error && error !== true ? error : (ownError ?? helperText ?? (days != null ? `About ${days} days` : null))
  const isError = Boolean(error) || tooLong
  const max = units.find((u) => u.value === value.unit)?.max ?? 365

  const setAmount = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 3)
    onChange?.({ ...value, amount: digits === '' ? null : Math.min(Number(digits), max) })
  }

  return (
    <div role="group" aria-labelledby={`${id}-label`} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </span>
      <div className={cn('flex h-10 overflow-hidden rounded-md border bg-white', isError ? 'border-red-600' : 'border-slate-300 focus-within:border-blue-600', disabled && 'opacity-60')}>
        <input
          ref={ref}
          type="text"
          inputMode="numeric"
          aria-label="Amount"
          aria-invalid={isError || undefined}
          aria-describedby={message != null ? `${id}-message` : undefined}
          placeholder="0"
          value={value.amount ?? ''}
          onChange={setAmount}
          onBlur={onBlur}
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
              event.preventDefault()
              const next = Math.min(max, Math.max(0, (value.amount ?? 0) + (event.key === 'ArrowUp' ? 1 : -1)))
              onChange?.({ ...value, amount: next })
            }
          }}
          disabled={disabled}
          className="w-20 min-w-0 flex-1 bg-transparent px-3 text-base tabular-nums outline-none placeholder:text-slate-500 sm:text-sm"
        />
        {/* Unit as a small segmented control */}
        <div role="radiogroup" aria-label="Unit" className="flex border-l border-slate-200 bg-slate-50 p-0.5">
          {units.map((unit) => (
            <button
              key={unit.value}
              type="button"
              role="radio"
              aria-checked={value.unit === unit.value}
              disabled={disabled}
              onClick={() => onChange?.({ amount: value.amount == null ? null : Math.min(value.amount, unit.max), unit: unit.value })}
              className={cn('cursor-pointer rounded px-2.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-blue-600', value.unit === unit.value ? 'border border-slate-200 bg-white text-blue-700' : 'text-slate-600 hover:text-slate-900')}
            >
              {unit.label}
            </button>
          ))}
        </div>
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', isError ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
