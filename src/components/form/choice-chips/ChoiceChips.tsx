/*
  Pill buttons to pick options. One (like radios) or many (like checkboxes).
  Usage:
    <ChoiceChips label="Skills" multiple max={5} options={skillOptions} value={skills} onChange={setSkills} />
    <ChoiceChips label="Size" options={[{ value: 's', label: 'Small' }, { value: 'm', label: 'Medium' }]} />
*/
import { useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'

export type ChipOption = {
  value: string
  label: ReactNode
  /** Icon before the label. */
  icon?: ReactNode
  disabled?: boolean
}

type CommonProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  required?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  /** Help text below the chips. */
  helperText?: ReactNode
  /** Error message below the chips. `true` = red borders without text. */
  error?: ReactNode
  options: ChipOption[]
  /** Called when focus leaves the whole group. */
  onBlur?: () => void
  disabled?: boolean
  size?: 'sm' | 'md'
  /** Ref to the first chip. React Hook Form uses it to focus on error. */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

type SingleProps = CommonProps & {
  multiple?: false
  value?: string | null
  defaultValue?: string | null
  onChange?: (value: string | null) => void
  /** Click the picked chip again to unselect it. */
  allowDeselect?: boolean
  max?: never
}

type MultipleProps = CommonProps & {
  multiple: true
  value?: string[]
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  /** Most chips that can be picked. Others are disabled when reached. */
  max?: number
  allowDeselect?: never
}

export type ChoiceChipsProps = SingleProps | MultipleProps

const sizeStyles = {
  sm: 'h-8 gap-1 px-3 text-[13px]',
  md: 'h-9 gap-1.5 px-3.5 text-sm',
}

export function ChoiceChips(props: ChoiceChipsProps) {
  const {
    label,
    hideLabel = false,
    required = false,
    optional = false,
    helperText,
    error,
    options,
    onBlur,
    disabled = false,
    size = 'md',
    ref,
    className,
  } = props
  const autoId = useId()
  const labelId = `${autoId}-label`
  const messageId = `${autoId}-message`

  // Everything is handled as an array inside; single mode uses 0 or 1 item.
  const toArray = (v: string | string[] | null | undefined) => (Array.isArray(v) ? v : v ? [v] : [])
  const [innerValue, setInnerValue] = useState<string[]>(() => toArray(props.defaultValue))
  const selected = props.value !== undefined ? toArray(props.value) : innerValue

  const max = props.multiple ? props.max : undefined
  const maxReached = max != null && selected.length >= max

  const chipRefs = useRef<(HTMLButtonElement | null)[]>([])

  const message = error ? (error === true ? null : error) : (helperText ?? null)

  const commit = (next: string[]) => {
    if (props.value === undefined) setInnerValue(next)
    if (props.multiple) props.onChange?.(next)
    else props.onChange?.(next[0] ?? null)
  }

  const toggle = (option: ChipOption) => {
    const isSelected = selected.includes(option.value)
    if (props.multiple) {
      if (isSelected) commit(selected.filter((v) => v !== option.value))
      else if (!maxReached) commit([...selected, option.value])
    } else if (isSelected) {
      if (props.allowDeselect) commit([])
    } else {
      commit([option.value])
    }
  }

  // Single mode works like radios: one Tab stop, arrows move and pick.
  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (props.multiple) return
    const delta = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
    if (!delta) return
    event.preventDefault()
    for (let step = 1; step <= options.length; step++) {
      const nextIndex = (index + delta * step + options.length) % options.length
      const next = options[nextIndex]
      if (!next.disabled && !disabled) {
        chipRefs.current[nextIndex]?.focus()
        commit([next.value])
        return
      }
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    onBlur?.()
  }

  // Single mode Tab stop: the picked chip, or the first one.
  const tabStop = Math.max(0, options.findIndex((option) => selected.includes(option.value)))

  return (
    <div onBlur={handleBlur} className={cn('flex min-w-0 flex-col gap-2', className)}>
      {label != null && (
        <span id={labelId} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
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
        role={props.multiple ? 'group' : 'radiogroup'}
        aria-labelledby={label != null ? labelId : undefined}
        aria-describedby={message != null ? messageId : undefined}
        aria-required={!props.multiple && required ? true : undefined}
        aria-invalid={error ? true : undefined}
        className="flex flex-wrap gap-2"
      >
        {options.map((option, index) => {
          const isSelected = selected.includes(option.value)
          const optionDisabled = disabled || option.disabled || (maxReached && !isSelected)
          return (
            <button
              key={option.value}
              ref={(node) => {
                chipRefs.current[index] = node
                // The parent's ref (React Hook Form focus on error) goes to the first chip.
                if (index === 0) mergeRefs(ref)(node)
              }}
              type="button"
              role={props.multiple ? undefined : 'radio'}
              aria-pressed={props.multiple ? isSelected : undefined}
              aria-checked={props.multiple ? undefined : isSelected}
              tabIndex={props.multiple ? undefined : index === tabStop ? 0 : -1}
              aria-disabled={optionDisabled || undefined}
              onClick={() => !optionDisabled && toggle(option)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'inline-flex items-center rounded-full border font-medium whitespace-nowrap transition-colors',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                "[&_svg:not([class*='size-'])]:size-4",
                sizeStyles[size],
                isSelected
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : cn('bg-white text-slate-700', error ? 'border-red-600' : 'border-slate-300'),
                optionDisabled
                  ? 'cursor-not-allowed opacity-50'
                  : cn('cursor-pointer', isSelected ? 'hover:bg-blue-100' : 'hover:border-slate-400 hover:bg-slate-50'),
              )}
            >
              {isSelected ? <HiCheck aria-hidden="true" /> : option.icon != null && <span aria-hidden="true" className="inline-flex">{option.icon}</span>}
              {option.label}
            </button>
          )
        })}
      </div>

      {(message != null || max != null) && (
        <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
          {message != null ? (
            <p id={messageId} className={error ? 'text-red-600' : 'text-slate-500'}>
              {message}
            </p>
          ) : (
            <span />
          )}
          {max != null && (
            <span aria-live="polite" className={cn('shrink-0 tabular-nums', maxReached ? 'font-medium text-slate-700' : 'text-slate-500')}>
              {selected.length}/{max} selected
            </span>
          )}
        </div>
      )}
    </div>
  )
}
