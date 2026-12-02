/*
  Drop area only: it checks the files and hands them over. It keeps no list (the parent does).
  Usage:
    <FileDropzone accept={['.pdf']} maxSize={5 * MB} onFiles={(accepted, rejected) => …} />
    <FileDropzone existing={files} maxFiles={5} size="sm" title="Add more files" />
  - Click, Enter / Space, drag & drop, or paste (Ctrl+V) while focused.
  - While dragging it shows whether the files are allowed (type check from the drag data).
  - Duplicates are checked against `existing`.
*/
import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiArrowUpTray, HiNoSymbol } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, describeAccept, formatBytes, type RejectedFile } from '@/lib/files'

export type FileDropzoneProps = {
  onFiles: (accepted: File[], rejected: RejectedFile[]) => void
  accept?: string[]
  maxSize?: number
  minSize?: number
  /** Most files in total, including `existing`. */
  maxFiles?: number
  /** Files already added (for duplicates and the count). */
  existing?: File[]
  multiple?: boolean
  checkContent?: boolean
  title?: ReactNode
  /** Rules line under the title. Default: made from accept / size / count. */
  hint?: ReactNode
  icon?: ReactNode
  size?: 'sm' | 'md' | 'lg'
  /** Red border (the field has an error). */
  invalid?: boolean
  disabled?: boolean
  /** id of the label, when a field label sits outside. */
  labelledBy?: string
  describedBy?: string
  ref?: Ref<HTMLDivElement>
  className?: string
}

const sizes = { sm: 'gap-1 px-3 py-3', md: 'gap-2 px-4 py-7', lg: 'gap-3 px-6 py-12' }

/** Can we tell from the drag data that a type is not allowed? (only MIME types are known while dragging) */
function dragAllowed(items: DataTransferItemList, accept?: string[]) {
  if (!accept?.length) return true
  const mimeRules = accept.filter((a) => !a.startsWith('.'))
  if (mimeRules.length < accept.length) return true // extensions can only be checked on drop
  return Array.from(items).every((item) => item.kind !== 'file' || !item.type || mimeRules.some((r) => (r.endsWith('/*') ? item.type.startsWith(r.slice(0, -1)) : item.type === r)))
}

export function FileDropzone({
  onFiles,
  accept,
  maxSize,
  minSize,
  maxFiles,
  existing = [],
  multiple = true,
  checkContent,
  title,
  hint,
  icon,
  size = 'md',
  invalid = false,
  disabled = false,
  labelledBy,
  describedBy,
  ref,
  className,
}: FileDropzoneProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [drag, setDrag] = useState<'none' | 'ok' | 'bad'>('none')
  const [checking, setChecking] = useState(false)

  const take = async (files: File[]) => {
    if (disabled || !files.length) return
    setChecking(true)
    const list = multiple ? files : files.slice(0, 1)
    const result = await checkFiles(list, { accept, maxSize, minSize, checkContent, maxFiles }, existing)
    setChecking(false)
    onFiles(result.accepted, result.rejected)
  }

  const onDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (disabled) return
    const ok = dragAllowed(event.dataTransfer.items, accept)
    event.dataTransfer.dropEffect = ok ? 'copy' : 'none'
    setDrag(ok ? 'ok' : 'bad')
  }
  const onDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDrag('none')
  }
  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDrag('none')
    void take(Array.from(event.dataTransfer.files))
  }
  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const files = Array.from(event.clipboardData.files)
    if (files.length) {
      event.preventDefault()
      void take(files)
    }
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!disabled) inputRef.current?.click()
    }
  }

  const rules = hint ?? [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)}`, maxFiles != null && multiple && `max ${maxFiles} files`].filter(Boolean).join(' · ')

  return (
    <div
      ref={ref}
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-labelledby={labelledBy ? `${labelledBy} ${id}-title` : undefined}
      aria-describedby={[`${id}-hint`, describedBy].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
      aria-invalid={invalid || undefined}
      aria-busy={checking || undefined}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={onKeyDown}
      onDragOver={onDragOver}
      onDragEnter={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      onPaste={onPaste}
      className={cn(
        'flex flex-col items-center justify-center rounded-lg border border-dashed text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
        sizes[size],
        size === 'sm' && 'flex-row gap-3',
        disabled
          ? 'cursor-not-allowed border-slate-300 bg-slate-50 opacity-60'
          : drag === 'ok'
            ? 'cursor-copy border-blue-600 bg-blue-50'
            : drag === 'bad'
              ? 'cursor-no-drop border-red-600 bg-red-50'
              : invalid
                ? 'cursor-pointer border-red-600 hover:bg-slate-50'
                : 'cursor-pointer border-slate-300 hover:border-slate-400 hover:bg-slate-50',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'flex shrink-0 items-center justify-center rounded-full [&>svg]:size-5',
          size === 'sm' ? 'size-8' : 'size-10',
          drag === 'bad' ? 'bg-red-100 text-red-700' : drag === 'ok' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600',
        )}
      >
        {drag === 'bad' ? <HiNoSymbol /> : (icon ?? <HiArrowUpTray />)}
      </span>
      <div className={cn(size === 'sm' && 'text-left')}>
        <p id={`${id}-title`} className="text-sm text-slate-700">
          {checking ? (
            'Checking files…'
          ) : drag === 'ok' ? (
            <span className="font-medium text-blue-700">Drop to add</span>
          ) : drag === 'bad' ? (
            <span className="font-medium text-red-700">These files are not allowed</span>
          ) : (
            (title ?? (
              <>
                <span className="font-medium text-blue-700">Click to upload</span> or drag and drop
              </>
            ))
          )}
        </p>
        <p id={`${id}-hint`} className="text-xs text-slate-500">
          {rules || 'Any file'}
          {!disabled && ' · or paste'}
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept?.join(',')}
        multiple={multiple}
        disabled={disabled}
        onChange={(e) => {
          void take(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />
    </div>
  )
}
