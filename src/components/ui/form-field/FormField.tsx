/*
  Label + any control + helper / error text, with the ids wired for screen readers.
  Use it to wrap a control that has no label of its own (a native input, a custom widget).
  Usage:
    <FormField label="Resume" required helperText="PDF up to 5 MB" error={errors.resume?.message}>
      {({ id, describedBy, invalid }) => <input id={id} type="file" aria-describedby={describedBy} aria-invalid={invalid} />}
    </FormField>
    // Group of controls (fieldset + legend):
    <FormField as="fieldset" label="Notify me by">…</FormField>
*/
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { FormMessage } from '@/components/ui/form-message'

export type FormFieldControlProps = { id: string; describedBy?: string; invalid?: boolean; required?: boolean }

export type FormFieldProps = {
  label: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  /** Text after the label, like "3 / 5". */
  labelAside?: ReactNode
  helperText?: ReactNode
  /** Error text; replaces the helper while shown. `true` = invalid without text. */
  error?: ReactNode
  warning?: ReactNode
  /** label + input (default) or fieldset + legend for groups. */
  as?: 'div' | 'fieldset'
  id?: string
  children: ReactNode | ((control: FormFieldControlProps) => ReactNode)
  className?: string
}

export function FormField({ label, hideLabel = false, required = false, optional = false, labelAside, helperText, error, warning, as = 'div', id: idProp, children, className }: FormFieldProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const invalid = Boolean(error)
  const text = error && error !== true ? error : (warning ?? helperText)
  const tone = error && error !== true ? 'error' : warning != null ? 'warning' : 'hint'
  const describedBy = text != null ? messageId : undefined

  const labelContent = (
    <>
      {label}
      {required && (
        <span aria-hidden="true" className="ml-0.5 text-red-600">
          *
        </span>
      )}
      {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
    </>
  )
  const control = typeof children === 'function' ? children({ id, describedBy, invalid: invalid || undefined, required: required || undefined }) : children
  const labelClass = cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')

  if (as === 'fieldset') {
    return (
      <fieldset aria-describedby={describedBy} aria-invalid={invalid || undefined} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
        <legend className={cn(labelClass, 'mb-1.5 flex w-full items-baseline justify-between')}>
          <span>{labelContent}</span>
          {labelAside != null && <span className="text-[13px] font-normal text-slate-500">{labelAside}</span>}
        </legend>
        {control}
        <FormMessage id={messageId} tone={tone}>
          {text}
        </FormMessage>
      </fieldset>
    )
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className={labelClass}>
          {labelContent}
        </label>
        {labelAside != null && <span className="text-[13px] text-slate-500">{labelAside}</span>}
      </div>
      {control}
      <FormMessage id={messageId} tone={tone}>
        {text}
      </FormMessage>
    </div>
  )
}
