/*
  Credential / certificate ID: monospace, trimmed, only letters, numbers and - _ / . allowed, copy button.
  Usage:
    <CredentialIdInput value={id} onChange={setId} />
*/
import { useId, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { HiFingerPrint } from 'react-icons/hi2'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export type CredentialIdInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: string
  onChange?: (id: string) => void
  onBlur?: () => void
  /** Turn letters to upper case. Default false. */
  uppercase?: boolean
  maxLength?: number
  placeholder?: string
  disabled?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function CredentialIdInput({
  label = 'Credential ID',
  required = false,
  optional = false,
  helperText = 'Letters, numbers and - _ / . only',
  error,
  value = '',
  onChange,
  onBlur,
  uppercase = false,
  maxLength = 60,
  placeholder = 'Enter the credential ID',
  disabled = false,
  ref,
  className,
}: CredentialIdInputProps) {
  const id = useId()
  const message = error && error !== true ? error : helperText

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    // Drop characters a credential ID never has (spaces are removed too).
    let next = event.target.value.replace(/[^A-Za-z0-9\-_/.]/g, '')
    if (uppercase) next = next.toUpperCase()
    onChange?.(next.slice(0, maxLength))
  }

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </label>
      <div className={cn('flex h-10 items-center gap-2 rounded-md border bg-white pr-1 pl-3', error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600', disabled && 'bg-slate-50 opacity-60')}>
        <HiFingerPrint aria-hidden="true" className="size-[18px] shrink-0 text-slate-400" />
        <input
          ref={ref}
          id={id}
          type="text"
          autoComplete="off"
          spellCheck={false}
          value={value}
          onChange={handleChange}
          onBlur={onBlur}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={message != null ? `${id}-message` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent font-mono text-sm tracking-wide outline-none placeholder:font-sans placeholder:tracking-normal placeholder:text-slate-500"
        />
        {value && <CopyButton value={value} ariaLabel="Copy credential ID" size="sm" />}
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}
    </div>
  )
}
