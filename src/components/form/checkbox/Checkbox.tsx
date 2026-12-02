/*
  Usage:
    <Checkbox label="Remember me" />
    <Checkbox label="I accept the terms" required error={errors.terms?.message} {...register('terms', { required: 'Please accept' })} />
    <Checkbox label="Select all" checked={all} indeterminate={some} onChange={toggleAll} />
    <Checkbox label="Newsletter" description="One email a month, no spam." />
*/
import { useEffect, useId, useMemo, useRef, type ComponentPropsWithRef, type ReactNode } from 'react'
import { HiCheck, HiMinus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'

type CheckboxSize = 'sm' | 'md'

type CheckboxOwnProps = {
  label?: ReactNode
  /** Smaller text under the label. */
  description?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  /** "Some selected" state (a dash), e.g. for a "Select all" box. */
  indeterminate?: boolean
  size?: CheckboxSize
  /** Classes for the outer wrapper. */
  className?: string
}

export type CheckboxProps = CheckboxOwnProps & Omit<ComponentPropsWithRef<'input'>, keyof CheckboxOwnProps | 'type' | 'size'>

const sizeStyles: Record<CheckboxSize, { box: string; icon: string; label: string }> = {
  sm: { box: 'size-4', icon: 'size-3', label: 'text-[13px] leading-4' },
  md: { box: 'size-[18px]', icon: 'size-3.5', label: 'text-sm leading-[18px]' },
}

export function Checkbox({
  label,
  description,
  error,
  indeterminate = false,
  size = 'md',
  className,
  id: idProp,
  required,
  disabled,
  ref,
  'aria-describedby': describedByProp,
  ...props
}: CheckboxProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const descriptionId = `${id}-description`
  const errorId = `${id}-error`
  const sizes = sizeStyles[size]

  const inputRef = useRef<HTMLInputElement>(null)
  const setRefs = useMemo(() => mergeRefs(inputRef, ref), [ref])

  // "indeterminate" only exists as a DOM property, not an HTML attribute.
  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate])

  const errorText = error && error !== true ? error : null
  const describedBy =
    [describedByProp, description != null && descriptionId, errorText != null && errorId].filter(Boolean).join(' ') ||
    undefined

  return (
    <div className={cn('flex flex-col gap-1', className)}>
      <div className="flex items-start gap-2.5">
        <span className={cn('relative inline-flex shrink-0', sizes.box)}>
          <input
            {...props}
            ref={setRefs}
            id={id}
            type="checkbox"
            required={required}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            aria-describedby={describedBy}
            className={cn(
              'peer size-full cursor-pointer appearance-none rounded border bg-white transition-colors',
              'checked:border-blue-600 checked:bg-blue-600 indeterminate:border-blue-600 indeterminate:bg-blue-600',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-red-600' : 'border-slate-400 hover:border-slate-500',
            )}
          />
          {indeterminate ? (
            <HiMinus aria-hidden="true" className={cn('pointer-events-none absolute inset-0 m-auto text-white', sizes.icon)} />
          ) : (
            <HiCheck
              aria-hidden="true"
              className={cn('pointer-events-none absolute inset-0 m-auto hidden text-white peer-checked:block', sizes.icon)}
            />
          )}
        </span>

        {(label != null || description != null) && (
          <div className="min-w-0">
            {label != null && (
              <label
                htmlFor={id}
                className={cn(
                  'block font-medium text-slate-800',
                  sizes.label,
                  disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer',
                )}
              >
                {label}
                {required && (
                  <span aria-hidden="true" className="ml-0.5 text-red-600">
                    *
                  </span>
                )}
              </label>
            )}
            {description != null && (
              <p id={descriptionId} className="mt-0.5 text-[13px] leading-5 text-slate-500">
                {description}
              </p>
            )}
          </div>
        )}
      </div>

      {errorText != null && (
        <p id={errorId} className="pl-7 text-[13px] leading-5 text-red-600">
          {errorText}
        </p>
      )}
    </div>
  )
}
