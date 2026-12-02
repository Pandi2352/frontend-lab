/*
  Pick how someone wants to be contacted. Cards with an icon, title and description.
  Usage:
    <ContactMethodSelector label="Preferred contact" value={method} onChange={setMethod} />
    <ContactMethodSelector options={[...defaultContactMethods, { value: 'post', label: 'Post', icon: <HiHome /> }]} />
*/
import { useId, useState, type FocusEvent, type ReactNode, type Ref } from 'react'
import { HiChatBubbleLeftRight, HiCheckCircle, HiDevicePhoneMobile, HiEnvelope, HiPhone } from 'react-icons/hi2'
import { IconAddon, type IconAddonColor } from '@/components/ui/icon-addon'
import { cn } from '@/lib/cn'

export type ContactMethodOption = {
  value: string
  label: string
  description?: ReactNode
  icon: ReactNode
  /** Icon tile color. */
  color?: IconAddonColor
  /** Small "Recommended" tag. */
  recommended?: boolean
  disabled?: boolean
  /** Why it can't be picked, e.g. "Add a phone number first". */
  disabledReason?: string
}

export type ContactMethodSelectorProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  options?: ContactMethodOption[]
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string) => void
  onBlur?: () => void
  /** Cards per row on wide screens. Default 4. */
  columns?: 2 | 3 | 4
  name?: string
  disabled?: boolean
  /** Ref to the picked (or first) radio. React Hook Form focuses it on error. */
  ref?: Ref<HTMLInputElement>
  className?: string
}

const defaultOptions: ContactMethodOption[] = [
  { value: 'email', label: 'Email', description: 'Updates in your inbox', icon: <HiEnvelope />, color: 'blue', recommended: true },
  { value: 'phone', label: 'Phone call', description: 'We call you', icon: <HiPhone />, color: 'green' },
  { value: 'sms', label: 'SMS', description: 'Short text messages', icon: <HiDevicePhoneMobile />, color: 'violet' },
  { value: 'whatsapp', label: 'WhatsApp', description: 'Chat messages', icon: <HiChatBubbleLeftRight />, color: 'green' },
]

const columnStyles = { 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3', 4: 'sm:grid-cols-2 xl:grid-cols-4' }

export function ContactMethodSelector({
  label = 'Preferred contact method',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  options = defaultOptions,
  value,
  defaultValue = null,
  onChange,
  onBlur,
  columns = 4,
  name,
  disabled = false,
  ref,
  className,
}: ContactMethodSelectorProps) {
  const autoId = useId()
  const groupName = name ?? autoId
  const messageId = `${autoId}-message`

  const [innerValue, setInnerValue] = useState<string | null>(defaultValue)
  const current = value !== undefined ? value : innerValue
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  const focusIndex = Math.max(
    options.findIndex((option) => option.value === current),
    options.findIndex((option) => !option.disabled),
  )

  const select = (next: string) => {
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
  }

  const handleBlur = (event: FocusEvent<HTMLFieldSetElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
  }

  return (
    <fieldset
      onBlur={handleBlur}
      disabled={disabled}
      aria-describedby={message != null ? messageId : undefined}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
      <legend className={cn('mb-2 text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </legend>

      <div className={cn('grid gap-3', columnStyles[columns])}>
        {options.map((option, index) => {
          const checked = current === option.value
          const optionDisabled = disabled || option.disabled
          return (
            // The whole card is the label, so clicking anywhere picks it. The radio inside gives keyboard support.
            <label
              key={option.value}
              className={cn(
                'relative flex items-start gap-3 rounded-lg border p-3 transition-colors',
                'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue-600',
                checked ? 'border-blue-600 bg-blue-50/60' : error ? 'border-red-600' : 'border-slate-300',
                optionDisabled ? 'cursor-not-allowed opacity-60' : cn('cursor-pointer', !checked && 'hover:border-slate-400 hover:bg-slate-50'),
              )}
            >
              <input
                ref={index === focusIndex ? ref : undefined}
                type="radio"
                name={groupName}
                value={option.value}
                checked={checked}
                onChange={() => select(option.value)}
                disabled={optionDisabled}
                required={required}
                aria-invalid={error ? true : undefined}
                aria-describedby={option.disabledReason && optionDisabled ? `${autoId}-${option.value}-reason` : undefined}
                className="sr-only"
              />
              <IconAddon icon={option.icon} color={option.color ?? 'blue'} variant={checked ? 'solid' : 'soft'} />
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-1.5">
                  <span className="text-sm font-medium text-slate-900">{option.label}</span>
                  {option.recommended && (
                    <span className="rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase">
                      Recommended
                    </span>
                  )}
                </span>
                {option.description != null && <span className="mt-0.5 block text-[13px] leading-5 text-slate-500">{option.description}</span>}
                {option.disabledReason && optionDisabled && (
                  <span id={`${autoId}-${option.value}-reason`} className="mt-0.5 block text-xs text-amber-700">
                    {option.disabledReason}
                  </span>
                )}
              </span>
              {/* Tick in the corner when picked */}
              <HiCheckCircle aria-hidden="true" className={cn('size-5 shrink-0 text-blue-600 transition-opacity', checked ? 'opacity-100' : 'opacity-0')} />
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
