/*
  Other professional profile: X, Medium, dev.to, Stack Overflow, Kaggle, Behance, Dribbble, YouTube …
  Usage:
    <SocialProfileInput value={url} onChange={setUrl} />
  Form validation: checkUrl(url, { allowedDomains, pathPattern }) from '@/lib/url' with the same rules.
*/
import { useId, useState, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { HiXMark, HiAtSymbol } from 'react-icons/hi2'
import { URLValidationIndicator } from '@/components/ui/url-validation-indicator'
import { URLPreview } from '@/components/ui/url-preview'
import { checkUrl, normalizeUrl, type UrlRules } from '@/lib/url'
import { cn } from '@/lib/cn'

export type SocialProfileInputProps = UrlRules & {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  value?: string
  onChange?: (url: string) => void
  onBlur?: () => void
  placeholder?: string
  /** Icon at the start. Default a globe. */
  icon?: ReactNode
  /** Preview card under a valid link. Default true. */
  showPreview?: boolean
  maxLength?: number
  id?: string
  name?: string
  disabled?: boolean
  readOnly?: boolean
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function SocialProfileInput({
  label = 'Other profile',
  required = false,
  optional = false,
  helperText,
  error,
  value = '',
  onChange,
  onBlur,
  placeholder = 'Enter another profile link',
  icon = <HiAtSymbol />,
  showPreview = true,
  maxLength = 2048,
  allowedDomains = ['x.com', 'twitter.com', 'medium.com', 'dev.to', 'stackoverflow.com', 'kaggle.com', 'behance.net', 'dribbble.com', 'youtube.com', 'gitlab.com', 'hashnode.com', 'leetcode.com'],
  domainLabel = 'supported profile',
  pathPattern = undefined,
  pathMessage = undefined,
  requireHttps,
  id: idProp,
  name,
  disabled = false,
  readOnly = false,
  ref,
  className,
}: SocialProfileInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  // Check after the first blur, then live (same timing as the form's errors).
  const [checked, setChecked] = useState(Boolean(value))
  const result = checkUrl(value, { allowedDomains, domainLabel, pathPattern, pathMessage, requireHttps })
  const showStatus = checked && result.status !== 'empty'
  const ownMessage = showStatus && result.status !== 'valid' ? result.message : null
  const message = error && error !== true ? error : (ownMessage ?? helperText ?? null)
  const isError = Boolean(error) || (showStatus && result.status === 'invalid')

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
      <div
        className={cn(
          'flex h-10 w-full items-center gap-2 rounded-md border bg-white px-3 text-base sm:text-sm [&_svg]:shrink-0',
          isError ? 'border-red-600' : showStatus && result.status === 'warning' ? 'border-amber-500' : 'border-slate-300 hover:border-slate-400 focus-within:border-blue-600',
          (disabled || readOnly) && 'bg-slate-50',
          disabled && 'opacity-60',
        )}
      >
        <span aria-hidden="true" className="inline-flex text-slate-400 [&_svg]:size-[18px]">
          {icon}
        </span>
        <input
          ref={ref}
          id={id}
          name={name}
          type="url"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="off"
          spellCheck={false}
          maxLength={maxLength}
          placeholder={placeholder}
          value={value}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange?.(event.target.value)}
          onBlur={() => {
            setChecked(true)
            // Tidy on blur: add https://, remove spaces and the trailing slash.
            const tidy = normalizeUrl(value)
            if (tidy !== value) onChange?.(tidy)
            onBlur?.()
          }}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={isError || undefined}
          aria-describedby={message != null ? `${id}-message` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-slate-500"
        />
        {showStatus && <URLValidationIndicator status={result.status} message={result.message} iconOnly />}
        {value && !disabled && !readOnly && (
          <button type="button" onClick={() => onChange?.('')} aria-label="Clear link" className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      {message != null && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', isError ? 'text-red-600' : showStatus && result.status === 'warning' ? 'text-amber-700' : 'text-slate-500')}>
          {message}
        </p>
      )}
      {showPreview && showStatus && result.status !== 'invalid' && !error && <URLPreview url={result.normalized} label={domainLabel} />}
    </div>
  )
}
