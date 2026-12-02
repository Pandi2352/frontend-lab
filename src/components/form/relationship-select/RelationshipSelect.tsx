/*
  Pick a relationship (Mother, Spouse, Friend …) with icons. "Other" lets the user type their own.
  Value: the option id ("mother") or the typed text for Other ("Neighbour").
  Usage:
    <RelationshipSelect label="Relationship" value={relation} onChange={setRelation} />
    <Controller name="relation" control={control} render={({ field, fieldState }) => (
      <RelationshipSelect {...field} error={fieldState.error?.message} />
    )} />
*/
import { useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import {
  HiAcademicCap,
  HiBriefcase,
  HiCheck,
  HiChevronDown,
  HiFaceSmile,
  HiHeart,
  HiHome,
  HiPencil,
  HiShieldCheck,
  HiSparkles,
  HiUser,
  HiUserGroup,
  HiUsers,
} from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type RelationshipOption = { value: string; label: string; icon: ReactNode }

const OTHER = 'other'

const defaultRelationships: RelationshipOption[] = [
  { value: 'mother', label: 'Mother', icon: <HiHeart /> },
  { value: 'father', label: 'Father', icon: <HiUser /> },
  { value: 'spouse', label: 'Spouse / Partner', icon: <HiSparkles /> },
  { value: 'sibling', label: 'Brother / Sister', icon: <HiUsers /> },
  { value: 'child', label: 'Son / Daughter', icon: <HiFaceSmile /> },
  { value: 'relative', label: 'Other relative', icon: <HiUserGroup /> },
  { value: 'guardian', label: 'Guardian', icon: <HiShieldCheck /> },
  { value: 'friend', label: 'Friend', icon: <HiHome /> },
  { value: 'colleague', label: 'Colleague', icon: <HiBriefcase /> },
  { value: 'teacher', label: 'Teacher / Mentor', icon: <HiAcademicCap /> },
  { value: OTHER, label: 'Other', icon: <HiPencil /> },
]

export type RelationshipSelectProps = {
  label?: ReactNode
  hideLabel?: boolean
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  options?: RelationshipOption[]
  /** Option id, or the typed text when "Other" is used. "" = nothing picked. */
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onBlur?: () => void
  placeholder?: string
  /** Placeholder of the text box for "Other". */
  otherPlaceholder?: string
  id?: string
  name?: string
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

export function RelationshipSelect({
  label = 'Relationship',
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  options = defaultRelationships,
  value,
  defaultValue = '',
  onChange,
  onBlur,
  placeholder = 'Select the relationship',
  otherPlaceholder = 'Enter the relationship',
  id: idProp,
  name,
  disabled = false,
  ref,
  className,
}: RelationshipSelectProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const labelId = `${id}-label`
  const listId = `${id}-list`
  const messageId = `${id}-message`
  const otherId = `${id}-other`

  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const otherRef = useRef<HTMLInputElement>(null)
  const typeahead = useRef({ text: '', timer: 0 as ReturnType<typeof setTimeout> | 0 })

  const [innerValue, setInnerValue] = useState(defaultValue)
  const current = value !== undefined ? value : innerValue
  // "Other" is on when it was picked, or when the value is typed text (not one of the ids).
  const [pickedOther, setPickedOther] = useState(false)
  const isKnown = options.some((option) => option.value === current && option.value !== OTHER)
  const otherMode = pickedOther || (current !== '' && !isKnown)
  const selected = otherMode ? options.find((option) => option.value === OTHER) : options.find((option) => option.value === current)

  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [focusOther, setFocusOther] = useState(false)

  useEffect(() => {
    if (open) listRef.current?.focus()
  }, [open])
  useEffect(() => {
    if (open) document.getElementById(`${id}-option-${activeIndex}`)?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndex, id])
  // After picking "Other", move the cursor into its text box.
  useEffect(() => {
    if (focusOther) otherRef.current?.focus()
  }, [focusOther])

  const commit = (next: string) => {
    if (value === undefined) setInnerValue(next)
    onChange?.(next)
  }

  const openList = () => {
    if (disabled) return
    const index = options.findIndex((option) => option.value === (otherMode ? OTHER : current))
    setActiveIndex(Math.max(0, index))
    setOpen(true)
  }

  const closeList = (returnFocus = true) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const choose = (option: RelationshipOption) => {
    setOpen(false)
    if (option.value === OTHER) {
      setPickedOther(true)
      if (isKnown || current === '') commit('') // typed text comes next
      setFocusOther(true)
    } else {
      setPickedOther(false)
      setFocusOther(false)
      commit(option.value)
      triggerRef.current?.focus()
    }
  }

  const jumpTo = (key: string) => {
    const t = typeahead.current
    clearTimeout(t.timer)
    t.text += key.toLowerCase()
    t.timer = setTimeout(() => (t.text = ''), 600)
    return options.findIndex((option) => option.label.toLowerCase().startsWith(t.text))
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    } else if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      const index = jumpTo(event.key)
      if (index >= 0 && options[index].value !== OTHER) {
        setPickedOther(false)
        commit(options[index].value)
      }
    }
  }

  const handleListKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const last = options.length - 1
    if (event.key === 'ArrowDown') setActiveIndex(activeIndex >= last ? 0 : activeIndex + 1)
    else if (event.key === 'ArrowUp') setActiveIndex(activeIndex <= 0 ? last : activeIndex - 1)
    else if (event.key === 'Home') setActiveIndex(0)
    else if (event.key === 'End') setActiveIndex(last)
    else if (event.key === 'Enter' || event.key === ' ') choose(options[activeIndex])
    else if (event.key === 'Escape') {
      event.stopPropagation()
      closeList()
    } else if (event.key === 'Tab') return closeList(false)
    else if (event.key.length === 1) {
      const index = jumpTo(event.key)
      if (index >= 0) setActiveIndex(index)
      return
    } else return
    event.preventDefault()
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    if (open) closeList(false)
    setFocusOther(false)
    onBlur?.()
  }

  const message = error ? (error === true ? null : error) : (helperText ?? null)

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('relative flex min-w-0 flex-col gap-1.5', className)}>
      <label id={labelId} htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </label>

      <div className="relative">
        <button
          ref={(node) => {
            triggerRef.current = node
            if (typeof ref === 'function') ref(node)
            else if (ref) ref.current = node
          }}
          id={id}
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={message != null ? messageId : undefined}
          disabled={disabled}
          onClick={() => (open ? closeList() : openList())}
          onKeyDown={handleTriggerKeyDown}
          className={cn(
            'flex h-10 w-full cursor-pointer items-center gap-2 rounded-md border bg-white px-3 text-left text-base text-slate-900 outline-none transition-colors sm:text-sm',
            error ? 'border-red-600' : open ? 'border-blue-600' : 'border-slate-300 hover:border-slate-400 focus:border-blue-600',
            disabled && 'cursor-not-allowed bg-slate-50 opacity-60',
          )}
        >
          {selected && <span aria-hidden="true" className="inline-flex shrink-0 text-slate-500 [&_svg]:size-[18px]">{selected.icon}</span>}
          <span className={cn('min-w-0 flex-1 truncate', !selected && 'text-slate-500')}>{selected?.label ?? placeholder}</span>
          <HiChevronDown aria-hidden="true" className={cn('size-4 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')} />
        </button>

        {open && (
          <div
            ref={listRef}
            id={listId}
            role="listbox"
            tabIndex={-1}
            aria-labelledby={labelId}
            aria-activedescendant={`${id}-option-${activeIndex}`}
            onKeyDown={handleListKeyDown}
            className={cn('absolute inset-x-0 top-full z-50 mt-1.5 max-h-64 overflow-y-auto rounded-lg border border-slate-300 bg-white p-1 outline-none', scrollbarThin)}
          >
            {options.map((option, index) => {
              const isSelected = option.value === OTHER ? otherMode : !otherMode && option.value === current
              return (
                <div
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseMove={() => index !== activeIndex && setActiveIndex(index)}
                  onClick={() => choose(option)}
                  className={cn(
                    'flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm',
                    index === activeIndex && 'bg-slate-100',
                    isSelected ? 'font-medium text-blue-700' : 'text-slate-800',
                    option.value === OTHER && 'mt-1 border-t border-slate-100 pt-2.5',
                  )}
                >
                  <span aria-hidden="true" className={cn('inline-flex shrink-0 [&_svg]:size-[18px]', isSelected ? 'text-blue-600' : 'text-slate-500')}>
                    {option.icon}
                  </span>
                  <span className="flex-1">{option.label}</span>
                  {isSelected && <HiCheck aria-hidden="true" className="size-4 text-blue-600" />}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* "Other": type the relationship */}
      {otherMode && (
        <input
          ref={otherRef}
          id={otherId}
          type="text"
          value={isKnown ? '' : current}
          onChange={(event) => commit(event.target.value)}
          placeholder={otherPlaceholder}
          aria-label="Relationship (other)"
          aria-invalid={error ? true : undefined}
          maxLength={40}
          disabled={disabled}
          className={cn(
            'h-10 w-full rounded-md border bg-white px-3 text-base text-slate-900 outline-none placeholder:text-slate-500 sm:text-sm',
            error ? 'border-red-600' : 'border-slate-300 hover:border-slate-400 focus:border-blue-600',
          )}
        />
      )}

      {message != null && (
        <p id={messageId} className={cn('text-[13px] leading-5', error ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      )}

      {name && <input type="hidden" name={name} value={current} />}
    </div>
  )
}
