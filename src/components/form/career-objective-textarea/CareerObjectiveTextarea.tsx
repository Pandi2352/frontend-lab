/*
  Career objective: 2–4 sentences about where you want to go. Counter, grows with the text, tips below.
  Usage:
    <CareerObjectiveTextarea value={text} onChange={(e) => setText(e.target.value)} />
*/
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { cn } from '@/lib/cn'
import { mergeRefs } from '@/lib/mergeRefs'
import { scrollbarThin } from '@/lib/styles'

type TextareaSize = 'sm' | 'md' | 'lg'
type Tone = 'default' | 'error' | 'warning' | 'success'

type CareerObjectiveTextareaOwnProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  /** Help text below. Hidden while an error, warning or success message shows. */
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  warning?: ReactNode
  success?: ReactNode
  size?: TextareaSize
  /** Counter below, e.g. "120/500". */
  showCount?: boolean
  /** Count characters (default) or words. */
  countMode?: 'characters' | 'words'
  /** Soft word limit for countMode="words" (shown red when over, typing is not blocked). */
  maxWords?: number
  /** Grow with the text between minRows and maxRows. Default true. */
  autoResize?: boolean
  /** Starting height in rows. Default 3. */
  minRows?: number
  /** Most rows before it scrolls (autoResize). Default 10. */
  maxRows?: number
  /** Drag handle. Default: none with autoResize, vertical without. */
  resize?: 'none' | 'vertical' | 'both'
  /** Ctrl + Enter (⌘ + Enter on Mac) calls this, e.g. to submit. */
  onSubmitShortcut?: () => void
  /** Default true. false = width fits the content. */
  fullWidth?: boolean
  /** Classes for the outer wrapper. */
  className?: string
  /** Classes for the <textarea>. */
  textareaClassName?: string
}

export type CareerObjectiveTextareaProps = CareerObjectiveTextareaOwnProps &
  Omit<ComponentPropsWithRef<'textarea'>, keyof CareerObjectiveTextareaOwnProps | 'rows'>

const sizeStyles: Record<TextareaSize, string> = {
  // md/lg use 16px text on phones so iOS does not zoom in on focus.
  sm: 'px-2.5 py-1.5 text-sm',
  md: 'px-3 py-2 text-base sm:text-sm',
  lg: 'px-3.5 py-2.5 text-base',
}

const toneStyles: Record<Tone, { box: string; message: string }> = {
  default: { box: 'border-slate-300 hover:border-slate-400 focus:border-blue-600', message: 'text-slate-500' },
  error: { box: 'border-red-600', message: 'text-red-600' },
  warning: { box: 'border-amber-500', message: 'text-amber-700' },
  success: { box: 'border-green-600', message: 'text-green-600' },
}

const resizeStyles = { none: 'resize-none', vertical: 'resize-y', both: 'resize' }

const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0)

export function CareerObjectiveTextarea({
  label = 'Career objective',
  hideLabel = false,
  optional = false,
  helperText = 'Say what you want to do next and what you bring, in 2–4 sentences',
  error,
  warning,
  success,
  size = 'md',
  showCount = true,
  countMode = 'characters',
  maxWords,
  autoResize = true,
  minRows = 4,
  maxRows = 10,
  resize,
  onSubmitShortcut,
  fullWidth = true,
  className,
  textareaClassName,
  id: idProp,
  required,
  disabled,
  readOnly,
  value,
  defaultValue,
  maxLength = 500,
  minLength = 50,
  onChange,
  onKeyDown,
  ref,
  'aria-describedby': describedByProp,
  placeholder = 'Enter your career objective, e.g. Frontend developer looking to grow into a lead role',
  ...props
}: CareerObjectiveTextareaProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const messageId = `${id}-message`
  const countId = `${id}-count`

  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const setRefs = useMemo(() => mergeRefs(textareaRef, ref), [ref])

  // Text for the counter. Controlled: from value. Uncontrolled: tracked on change.
  const [innerText, setInnerText] = useState(() => String(defaultValue ?? ''))
  const text = value != null ? String(value) : innerText

  /** Sets the height to fit the text, between minRows and maxRows. */
  const fitHeight = useCallback(() => {
    const el = textareaRef.current
    if (!el || !autoResize) return
    const style = getComputedStyle(el)
    const lineHeight = parseFloat(style.lineHeight) || 20
    const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
    const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
    const min = lineHeight * minRows + padding + border
    const max = maxRows ? lineHeight * maxRows + padding + border : Infinity

    el.style.height = 'auto' // shrink first so scrollHeight can go down when text is deleted
    const needed = el.scrollHeight + border
    el.style.height = `${Math.min(Math.max(needed, min), max)}px`
    el.style.overflowY = needed > max ? 'auto' : 'hidden'
  }, [autoResize, minRows, maxRows])

  // Fit on every text change (also after React Hook Form fills the value on mount).
  useLayoutEffect(() => {
    fitHeight()
  }, [text, fitHeight])

  // Width changes change the line wrapping, so fit again.
  useEffect(() => {
    if (!autoResize) return
    window.addEventListener('resize', fitHeight)
    return () => window.removeEventListener('resize', fitHeight)
  }, [autoResize, fitHeight])

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value == null) setInnerText(event.target.value)
    onChange?.(event)
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (onSubmitShortcut && event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      onSubmitShortcut()
    }
    onKeyDown?.(event)
  }

  // Counter
  const count = countMode === 'words' ? countWords(text) : text.length
  const limit = countMode === 'words' ? maxWords : maxLength
  const nearLimit = limit != null && count >= limit * 0.9
  const overLimit = limit != null && count > limit
  const remaining = limit != null ? limit - count : null
  const unit = countMode === 'words' ? 'words' : 'characters'
  // "8 more needed" while under minLength (only after typing starts).
  const missing = minLength != null && text.length > 0 && text.length < minLength ? minLength - text.length : 0

  // What shows below. Priority: error > warning > success > helper text.
  const tone: Tone = error ? 'error' : warning ? 'warning' : success ? 'success' : 'default'
  const status = error || warning || success
  const message = status ? (status === true ? null : status) : (helperText ?? null)

  const describedBy =
    [describedByProp, message != null && messageId, showCount && countId].filter(Boolean).join(' ') || undefined

  return (
    <div className={cn('flex flex-col gap-1.5', fullWidth ? 'w-full' : 'w-fit', className)}>
      {label != null && (
        <label htmlFor={id} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </label>
      )}

      <textarea
        {...props}
        placeholder={placeholder}
        ref={setRefs}
        id={id}
        rows={minRows}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        minLength={minLength}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        aria-invalid={error || overLimit ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          'block w-full rounded-md border bg-white text-slate-900 outline-none transition-colors placeholder:text-slate-500',
          scrollbarThin,
          sizeStyles[size],
          toneStyles[overLimit && tone === 'default' ? 'error' : tone].box,
          resizeStyles[resize ?? (autoResize ? 'none' : 'vertical')],
          readOnly && 'bg-slate-50',
          disabled && 'cursor-not-allowed bg-slate-50 opacity-60 hover:border-slate-300',
          textareaClassName,
        )}
      />

      {(message != null || showCount) && (
        <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
          {message != null ? (
            <p id={messageId} className={toneStyles[tone].message}>
              {message}
            </p>
          ) : (
            <span />
          )}
          {showCount && (
            <span
              id={countId}
              className={cn(
                'shrink-0 tabular-nums',
                overLimit ? 'font-medium text-red-600' : nearLimit ? 'text-amber-700' : 'text-slate-500',
              )}
            >
              {missing > 0 && <span className="text-slate-500">{missing} more needed · </span>}
              {limit != null ? `${count}/${limit}` : `${count} ${unit}`}
            </span>
          )}
        </div>
      )}

      {/* Screen readers hear how much is left, only near the limit (not on every key). */}
      {showCount && (
        <span aria-live="polite" className="sr-only">
          {remaining != null && nearLimit ? (overLimit ? `${-remaining} ${unit} over the limit` : `${remaining} ${unit} left`) : ''}
        </span>
      )}
    </div>
  )
}
