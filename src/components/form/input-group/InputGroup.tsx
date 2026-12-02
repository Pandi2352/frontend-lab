/*
  Puts fields side by side as one control: shared label, joined borders (attached) or a gap.
  Usage:
    <InputGroup label="Notice period" attached>
      <input … /><select … />
    </InputGroup>
    <InputGroup label="Salary range" helperText="Per year">{fromField}{toField}</InputGroup>
*/
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type InputGroupProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** Join the children into one bar (shared borders, inner corners squared). */
  attached?: boolean
  /** Stack on phones. Default true. */
  stackOnMobile?: boolean
  children: ReactNode
  className?: string
}

export function InputGroup({ label, required = false, optional = false, helperText, error, attached = false, stackOnMobile = true, children, className }: InputGroupProps) {
  const id = useId()
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  return (
    <div role="group" aria-labelledby={label != null ? `${id}-label` : undefined} aria-describedby={message != null ? `${id}-message` : undefined} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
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
      <div
        className={cn(
          'flex',
          stackOnMobile && !attached ? 'flex-col gap-2 sm:flex-row sm:items-start' : 'flex-row items-stretch',
          !attached && !stackOnMobile && 'gap-2',
          attached && '[&>*]:min-w-0 [&>*:not(:first-child)]:-ml-px [&>*:not(:first-child)]:rounded-l-none [&>*:not(:last-child)]:rounded-r-none [&>*:focus-within]:z-10',
          '[&>*]:flex-1',
        )}
      >
        {children}
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
