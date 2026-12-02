/*
  Drag & drop several files, then sort and remove them before they are sent with the form.
  Usage:
    <DragDropUpload label="Transcripts" accept={['.pdf']} maxFiles={3} maxSize={10 * MB} value={files} onChange={setFiles} />
  - Drop, click, keyboard or paste. Each invalid file gets its own message; valid ones are added.
  - Thumbnails for images, type icons for documents.
  - Move up / down to set the order, remove one, or clear all.
*/
import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiArrowDown, HiArrowUp, HiArrowUpTray, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, describeAccept, formatBytes, releaseObjectUrl, type RejectedFile } from '@/lib/files'
import { FileThumbnail } from '@/components/files/file-thumbnail'

export type DragDropUploadProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  accept?: string[]
  maxSize?: number
  minSize?: number
  maxFiles?: number
  checkContent?: boolean
  value?: File[]
  onChange?: (files: File[]) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  /** Show move up / down. Default true. */
  reorderable?: boolean
  disabled?: boolean
  id?: string
  ref?: Ref<HTMLDivElement>
  className?: string
}

const iconButton =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-30'

export function DragDropUpload({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  accept,
  maxSize,
  minSize,
  maxFiles = 10,
  checkContent,
  value,
  onChange,
  onBlur,
  onFilesSelected,
  reorderable = true,
  disabled = false,
  id: idProp,
  ref,
  className,
}: DragDropUploadProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState<File[]>([])
  const files = value ?? inner
  const [dragging, setDragging] = useState(false)
  const [rejections, setRejections] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState('')
  const full = files.length >= maxFiles

  const commit = (next: File[], message: string) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
    setAnnouncement(message)
  }

  const add = async (incoming: File[]) => {
    if (disabled || !incoming.length) return
    const { accepted, rejected } = await checkFiles(incoming, { accept, maxSize, minSize, checkContent, maxFiles }, files)
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
    onFilesSelected?.(accepted, rejected)
    if (accepted.length) commit([...files, ...accepted], `${accepted.length} ${accepted.length === 1 ? 'file' : 'files'} added`)
  }

  const remove = (index: number) => {
    const file = files[index]
    releaseObjectUrl(file)
    commit(
      files.filter((_, i) => i !== index),
      `${file.name} removed`,
    )
    setRejections([])
  }

  const move = (index: number, step: -1 | 1) => {
    const next = [...files]
    ;[next[index], next[index + step]] = [next[index + step], next[index]]
    commit(next, `${files[index].name} moved to position ${index + step + 1}`)
  }

  const clearAll = () => {
    files.forEach(releaseObjectUrl)
    commit([], 'All files removed')
    setRejections([])
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void add(Array.from(event.dataTransfer.files))
  }
  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (event.clipboardData.files.length) {
      event.preventDefault()
      void add(Array.from(event.clipboardData.files))
    }
  }
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      inputRef.current?.click()
    }
  }
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) onBlur?.()
  }

  const showError = rejections.length > 0 || Boolean(error)
  const message = rejections.length ? rejections : error && error !== true ? error : helperText
  const rules = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)} each`, `max ${maxFiles} files`].filter(Boolean).join(' · ')

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <div className="flex items-baseline justify-between gap-3">
          <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
            {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
          </span>
          <span className="text-[13px] text-slate-500 tabular-nums">
            {files.length} / {maxFiles}
          </span>
        </div>
      )}

      {!full && (
        <div
          ref={ref}
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={label != null ? `${id}-label` : undefined}
          aria-describedby={`${id}-rules${message ? ` ${id}-message` : ''}`}
          aria-invalid={showError || undefined}
          aria-disabled={disabled || undefined}
          onClick={() => !disabled && inputRef.current?.click()}
          onKeyDown={onKeyDown}
          onDragOver={(e) => {
            e.preventDefault()
            if (!disabled) setDragging(true)
          }}
          onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDragging(false)}
          onDrop={onDrop}
          onPaste={onPaste}
          className={cn(
            'flex items-center justify-center gap-3 rounded-lg border border-dashed px-4 py-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
            disabled ? 'cursor-not-allowed opacity-60' : dragging ? 'cursor-copy border-blue-600 bg-blue-50' : showError ? 'cursor-pointer border-red-600' : 'cursor-pointer border-slate-300 hover:bg-slate-50',
          )}
        >
          <HiArrowUpTray aria-hidden="true" className={cn('size-5', dragging ? 'text-blue-700' : 'text-slate-500')} />
          <div className="text-left">
            <p className="text-sm text-slate-700">{dragging ? <span className="font-medium text-blue-700">Drop files to add</span> : <><span className="font-medium text-blue-700">Drag files here</span> or click to browse</>}</p>
            <p id={`${id}-rules`} className="text-xs text-slate-500">
              {rules}
            </p>
          </div>
        </div>
      )}
      <input ref={inputRef} type="file" multiple accept={accept?.join(',')} onChange={(e) => { void add(Array.from(e.target.files ?? [])); e.target.value = '' }} tabIndex={-1} aria-hidden="true" className="hidden" />

      {files.length > 0 && (
        <>
          <ol aria-label="Chosen files" className="flex flex-col gap-1.5">
            {files.map((file, index) => (
              <li key={`${file.name}-${file.lastModified}`} className="flex items-center gap-2.5 rounded-lg border border-slate-200 px-2 py-1.5">
                <span className="w-4 text-center text-xs text-slate-400 tabular-nums">{index + 1}</span>
                <FileThumbnail file={file} size="sm" />
                <span className="min-w-0 flex-1">
                  <span title={file.name} className="block truncate text-[13px] font-medium text-slate-800">
                    {file.name}
                  </span>
                  <span className="block text-xs text-slate-500">{formatBytes(file.size)}</span>
                </span>
                {reorderable && files.length > 1 && (
                  <>
                    <button type="button" aria-label={`Move ${file.name} up`} disabled={disabled || index === 0} onClick={() => move(index, -1)} className={iconButton}>
                      <HiArrowUp aria-hidden="true" className="size-4" />
                    </button>
                    <button type="button" aria-label={`Move ${file.name} down`} disabled={disabled || index === files.length - 1} onClick={() => move(index, 1)} className={iconButton}>
                      <HiArrowDown aria-hidden="true" className="size-4" />
                    </button>
                  </>
                )}
                <button type="button" aria-label={`Remove ${file.name}`} disabled={disabled} onClick={() => remove(index)} className={cn(iconButton, 'hover:bg-red-50 hover:text-red-700')}>
                  <HiXMark aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ol>
          {files.length > 1 && (
            <button type="button" onClick={clearAll} disabled={disabled} className="w-fit cursor-pointer text-[13px] font-medium text-red-700 underline-offset-2 hover:underline">
              Remove all
            </button>
          )}
        </>
      )}

      {message && (
        <div id={`${id}-message`} className={cn('text-[13px] leading-5', showError ? 'text-red-600' : 'text-slate-500')}>
          {Array.isArray(message) ? message.length === 1 ? <p>{message[0]}</p> : <ul className="list-disc pl-4">{message.map((m) => <li key={m}>{m}</li>)}</ul> : <p>{message}</p>}
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  )
}
