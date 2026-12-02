/*
  Pick several options with checkboxes. Select all, min / max, columns.
  Usage:
    <CheckboxGroup label="Employment types" options={types} value={picked} onChange={setPicked} />
    <CheckboxGroup options={days} columns={3} max={2} showSelectAll={false} />
*/
import { useEffect, useId, useRef, type ReactNode, type Ref } from 'react'
import { HiCheck, HiMinus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type CheckboxGroupOption = { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean }

export type CheckboxGroupProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  options: CheckboxGroupOption[]
  value?: string[]
  onChange?: (value: string[]) => void
  onBlur?: () => void
  /** Most picks: others are disabled when reached. */
  max?: number
  /** "Select all" box with the dash for "some". Default true when there are 3+ options. */
  showSelectAll?: boolean
  columns?: 1 | 2 | 3 | 4
  disabled?: boolean
  /** Ref to the first checkbox (React Hook Form focus). */
  ref?: Ref<HTMLInputElement>
  className?: string
}

const columnStyles = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 lg:grid-cols-4' }
const box =
  'peer size-[18px] shrink-0 cursor-pointer appearance-none rounded border border-slate-400 bg-white checked:border-blue-600 checked:bg-blue-600 indeterminate:border-blue-600 indeterminate:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50'

export function CheckboxGroup({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  options,
  value = [],
  onChange,
  onBlur,
  max,
  showSelectAll = options.length >= 3,
  columns = 2,
  disabled = false,
  ref,
  className,
}: CheckboxGroupProps) {
  const id = useId()
  const allRef = useRef<HTMLInputElement>(null)
  const enabled = options.filter((o) => !o.disabled)
  const allOn = enabled.length > 0 && enabled.every((o) => value.includes(o.value))
  const someOn = !allOn && value.length > 0
  const full = max != null && value.length >= max
  const message = error ? (error === true ? null : error) : (helperText ?? null)

  useEffect(() => {
    if (allRef.current) allRef.current.indeterminate = someOn
  }, [someOn])

  const toggle = (option: string) => onChange?.(value.includes(option) ? value.filter((v) => v !== option) : [...value, option])
  const toggleAll = () => onChange?.(allOn ? [] : enabled.map((o) => o.value).slice(0, max ?? Infinity))

  return (
    <fieldset
      disabled={disabled}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
      }}
      aria-describedby={message != null ? `${id}-message` : undefined}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      {label != null && (
        <legend className="mb-2 flex w-full items-baseline justify-between gap-2 text-sm font-medium text-slate-800">
          <span>
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
            {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
          </span>
          {max != null && <span className="text-xs font-normal text-slate-500 tabular-nums">{value.length}/{max}</span>}
        </legend>
      )}

      {showSelectAll && (
        <label className="flex w-fit cursor-pointer items-center gap-2.5 border-b border-slate-200 pb-2 text-sm font-medium text-slate-700">
          <span className="relative inline-flex">
            <input ref={allRef} type="checkbox" checked={allOn} onChange={toggleAll} className={box} />
            {someOn ? (
              <HiMinus aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white" />
            ) : (
              <HiCheck aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block" />
            )}
          </span>
          Select all
        </label>
      )}

      <div className={cn('grid gap-2.5', columnStyles[columns])}>
        {options.map((option, index) => {
          const checked = value.includes(option.value)
          const blocked = option.disabled || (full && !checked)
          return (
            <label key={option.value} className={cn('flex items-start gap-2.5', blocked ? 'cursor-not-allowed opacity-60' : 'cursor-pointer')}>
              <span className="relative mt-px inline-flex">
                <input
                  ref={index === 0 ? ref : undefined}
                  type="checkbox"
                  checked={checked}
                  disabled={blocked}
                  onChange={() => toggle(option.value)}
                  aria-invalid={error ? true : undefined}
                  className={cn(box, Boolean(error) && !checked && 'border-red-600')}
                />
                <HiCheck aria-hidden="true" className="pointer-events-none absolute inset-0 m-auto hidden size-3.5 text-white peer-checked:block" />
              </span>
              <span className="min-w-0">
                <span className="block text-sm leading-[18px] text-slate-800">{option.label}</span>
                {option.description != null && <span className="block text-[13px] leading-5 text-slate-500">{option.description}</span>}
              </span>
            </label>
          )
        })}
      </div>

      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </fieldset>
  )
}
