/*
  Rich text editor (Quill 2). Value is HTML. Counts characters / words of the plain text.
  Usage:
    <RichTextEditor label="Job responsibilities" value={html} onChange={setHtml} maxLength={2000} />
    <RichTextEditor toolbar="basic" minLength={30} placeholder="Describe your work" />
  Security: show saved HTML as text (htmlToText), or sanitize it before using it as HTML.
*/
import { useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import Quill from 'quill'
// Quill needs its own stylesheet; everything we change is done with Tailwind classes below.
import 'quill/dist/quill.snow.css'
import { cn } from '@/lib/cn'
import { countWords } from './richText'

export type RichTextToolbar = 'full' | 'basic' | 'minimal'

export type RichTextEditorHandle = { focus: () => void }

export type RichTextEditorProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** HTML. "" = empty. */
  value?: string
  /** HTML (empty editor gives "") and the plain text. */
  onChange?: (html: string, text: string) => void
  onBlur?: () => void
  placeholder?: string
  /** Toolbar size. Default "full". */
  toolbar?: RichTextToolbar
  /** Characters of plain text: shown in the counter. */
  minLength?: number
  maxLength?: number
  /** Stop typing at maxLength (default: soft limit, shown red). */
  hardLimit?: boolean
  /** Count words instead of characters. */
  countWordsMode?: boolean
  readOnly?: boolean
  disabled?: boolean
  /** Editor height. Default "md". */
  height?: 'sm' | 'md' | 'lg'
  /** Focus handle for React Hook Form. */
  ref?: Ref<RichTextEditorHandle>
  className?: string
}

const toolbars: Record<RichTextToolbar, unknown[]> = {
  full: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ color: [] }, { background: [] }],
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ indent: '-1' }, { indent: '+1' }],
    [{ align: [] }],
    ['blockquote', 'code-block', 'link'],
    [{ script: 'sub' }, { script: 'super' }],
    ['clean'],
    ['undo', 'redo'],
  ],
  basic: [['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['link'], ['clean'], ['undo', 'redo']],
  minimal: [['bold', 'italic'], [{ list: 'bullet' }]],
}

// Undo / redo buttons need icons (Quill has none built in).
const icons = Quill.import('ui/icons') as Record<string, string>
icons.undo =
  '<svg viewBox="0 0 18 18"><polygon class="ql-fill ql-stroke" points="6 10 4 12 2 10 6 10"></polygon><path class="ql-stroke" d="M8.09,13.91A4.6,4.6,0,0,0,9,14,5,5,0,1,0,4,9"></path></svg>'
icons.redo =
  '<svg viewBox="0 0 18 18"><polygon class="ql-fill ql-stroke" points="12 10 14 12 16 10 12 10"></polygon><path class="ql-stroke" d="M9.91,13.91A4.6,4.6,0,0,1,9,14a5,5,0,1,1,5-5"></path></svg>'

const heights = { sm: '[&_.ql-editor]:min-h-24', md: '[&_.ql-editor]:min-h-40', lg: '[&_.ql-editor]:min-h-64' }

/** Quill's empty document is "<p><br></p>": treat it as "". */
const readHtml = (quill: Quill) => (quill.getLength() <= 1 ? '' : quill.root.innerHTML)

export function RichTextEditor({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  value = '',
  onChange,
  onBlur,
  placeholder = 'Start writing…',
  toolbar = 'full',
  minLength,
  maxLength,
  hardLimit = false,
  countWordsMode = false,
  readOnly = false,
  disabled = false,
  height = 'md',
  ref,
  className,
}: RichTextEditorProps) {
  const id = useId()
  const labelId = `${id}-label`
  const messageId = `${id}-message`
  const countId = `${id}-count`
  const hostRef = useRef<HTMLDivElement>(null)
  const quillRef = useRef<Quill | null>(null)
  // The HTML we last reported, so a parent update with the same value doesn't reset the cursor.
  const lastHtml = useRef(value)
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)

  // Latest callbacks / limits in refs: Quill is created once and keeps these listeners.
  const latest = useRef({ onChange, onBlur, maxLength, hardLimit })
  useEffect(() => {
    latest.current = { onChange, onBlur, maxLength, hardLimit }
  })
  const initial = useRef({ value, placeholder, toolbar, readOnly: readOnly || disabled })

  useImperativeHandle(ref, () => ({ focus: () => quillRef.current?.focus() }), [])

  // Create Quill once. It adds its own toolbar next to the editor, so the host is emptied on cleanup
  // (StrictMode mounts twice in development).
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    const editor = document.createElement('div')
    host.appendChild(editor)
    const { value: startValue, placeholder: startPlaceholder, toolbar: startToolbar, readOnly: startReadOnly } = initial.current

    const quill = new Quill(editor, {
      theme: 'snow',
      placeholder: startPlaceholder,
      readOnly: startReadOnly,
      modules: {
        toolbar: {
          container: toolbars[startToolbar],
          handlers: {
            undo: () => quill.history.undo(),
            redo: () => quill.history.redo(),
          },
        },
        history: { delay: 800, maxStack: 200, userOnly: true },
      },
    })

    if (startValue) quill.setContents(quill.clipboard.convert({ html: startValue }), 'silent')
    setText(quill.getText().trim())

    // Accessibility: the editable area is a labelled multi-line text box.
    quill.root.setAttribute('role', 'textbox')
    quill.root.setAttribute('aria-multiline', 'true')
    quill.root.setAttribute('aria-labelledby', labelId)
    // Toolbar buttons get names for screen readers.
    host.querySelectorAll<HTMLButtonElement>('.ql-toolbar button').forEach((button) => {
      const format = [...button.classList].find((name) => name.startsWith('ql-'))?.slice(3) ?? 'format'
      const name = button.value ? `${format} ${button.value}` : format
      button.setAttribute('aria-label', name.replace('-', ' '))
      button.title = name.replace('-', ' ')
    })

    quill.on('text-change', (_delta, _old, source) => {
      const { maxLength: max, hardLimit: hard } = latest.current
      // Hard limit: cut what goes over (the newline Quill keeps at the end is not counted).
      if (hard && max != null && quill.getLength() - 1 > max && source === 'user') {
        quill.deleteText(max, quill.getLength(), 'silent')
      }
      const plain = quill.getText().trim()
      const html = readHtml(quill)
      lastHtml.current = html
      setText(plain)
      latest.current.onChange?.(html, plain)
    })

    quill.on('selection-change', (range, oldRange) => {
      setFocused(range != null)
      if (range == null && oldRange != null) latest.current.onBlur?.()
    })

    quillRef.current = quill
    return () => {
      quillRef.current = null
      host.innerHTML = ''
    }
  }, [labelId])

  // Value changed from outside (reset, coming back to the step): load it without moving focus.
  useEffect(() => {
    const quill = quillRef.current
    if (!quill || value === lastHtml.current) return
    quill.setContents(quill.clipboard.convert({ html: value }), 'silent')
    lastHtml.current = value
    setText(quill.getText().trim())
  }, [value])

  useEffect(() => {
    quillRef.current?.enable(!readOnly && !disabled)
  }, [readOnly, disabled])

  // aria-invalid / describedby on the editable area follow the props.
  const message = error ? (error === true ? null : error) : (helperText ?? null)
  useEffect(() => {
    const root = quillRef.current?.root
    if (!root) return
    root.setAttribute('aria-describedby', [message != null && messageId, countId].filter(Boolean).join(' '))
    if (error) root.setAttribute('aria-invalid', 'true')
    else root.removeAttribute('aria-invalid')
  }, [error, message, messageId, countId])

  const count = countWordsMode ? countWords(text) : text.length
  const over = maxLength != null && count > maxLength
  const near = maxLength != null && count >= maxLength * 0.9
  const missing = minLength != null && text.length > 0 && text.length < minLength ? minLength - text.length : 0

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      <span id={labelId} className="text-sm font-medium text-slate-800">
        {label}
        {required && (
          <span aria-hidden="true" className="ml-0.5 text-red-600">
            *
          </span>
        )}
        {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </span>

      <div
        ref={hostRef}
        className={cn(
          // Restyle Quill with Tailwind: borders, radius, font, placeholder, focus.
          '[&_.ql-toolbar]:rounded-t-md [&_.ql-toolbar]:bg-slate-50 [&_.ql-toolbar]:font-[inherit]',
          '[&_.ql-container]:rounded-b-md [&_.ql-container]:font-[inherit] [&_.ql-container]:text-sm',
          '[&_.ql-editor]:leading-6 [&_.ql-editor]:text-slate-900',
          '[&_.ql-editor.ql-blank::before]:text-slate-500 [&_.ql-editor.ql-blank::before]:not-italic',
          '[&_.ql-snow_.ql-tooltip]:z-50 [&_.ql-snow_.ql-tooltip]:rounded-md [&_.ql-snow_.ql-tooltip]:shadow-none',
          '[&_.ql-toolbar_button:focus-visible]:outline-2 [&_.ql-toolbar_button:focus-visible]:outline-blue-600',
          error
            ? '[&_.ql-container]:border-red-600! [&_.ql-toolbar]:border-red-600!'
            : focused
              ? '[&_.ql-container]:border-blue-600! [&_.ql-toolbar]:border-blue-600!'
              : '[&_.ql-container]:border-slate-300! [&_.ql-toolbar]:border-slate-300!',
          heights[height],
          (readOnly || disabled) && '[&_.ql-container]:bg-slate-50 [&_.ql-toolbar]:pointer-events-none [&_.ql-toolbar]:opacity-50',
          disabled && 'opacity-60',
        )}
      />

      <div className="flex items-start justify-between gap-3 text-[13px] leading-5">
        {message != null ? (
          <p id={messageId} className={error ? 'text-red-600' : 'text-slate-500'}>
            {message}
          </p>
        ) : (
          <span />
        )}
        <span id={countId} className={cn('shrink-0 tabular-nums', over ? 'font-medium text-red-600' : near ? 'text-amber-700' : 'text-slate-500')}>
          {missing > 0 && <span className="text-slate-500">{missing} more needed · </span>}
          {count}
          {maxLength != null && `/${maxLength}`} {countWordsMode ? 'words' : 'characters'}
        </span>
      </div>
    </div>
  )
}
