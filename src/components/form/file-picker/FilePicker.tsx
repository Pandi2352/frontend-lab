/*
  Choose a file from different sources: browse, take a photo (phones), paste, or drop.
  Usage:
    <FilePicker label="ID document" accept={['.pdf', 'image/*']} maxSize={5 * MB} value={files} onChange={setFiles} />
    <FilePicker label="Receipts" maxFiles={4} sources={['browse', 'paste']} />
  - "Take a photo" opens the back camera on phones (capture); it shows only when images are allowed.
  - "Paste" reads an image from the clipboard (browser asks permission); hidden where not supported.
  - Drop anywhere on the panel. Chosen files show with a thumbnail and remove button.
*/
import { useId, useRef, useState, type DragEvent, type FocusEvent, type ReactNode, type Ref } from 'react'
import { HiCamera, HiClipboardDocument, HiFolderOpen, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, describeAccept, formatBytes, releaseObjectUrl, type RejectedFile } from '@/lib/files'
import { FileThumbnail } from '@/components/files/file-thumbnail'

export type FilePickerSource = 'browse' | 'camera' | 'paste'

export type FilePickerProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  accept?: string[]
  maxSize?: number
  minSize?: number
  /** 1 (default) replaces the file on a new pick. */
  maxFiles?: number
  checkContent?: boolean
  sources?: FilePickerSource[]
  value?: File[]
  onChange?: (files: File[]) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  disabled?: boolean
  id?: string
  /** Ref to the first source button. */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const sourceButton =
  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50'

export function FilePicker({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  accept,
  maxSize,
  minSize,
  maxFiles = 1,
  checkContent,
  sources = ['browse', 'camera', 'paste'],
  value,
  onChange,
  onBlur,
  onFilesSelected,
  disabled = false,
  id: idProp,
  ref,
  className,
}: FilePickerProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const browseRef = useRef<HTMLInputElement>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState<File[]>([])
  const files = value ?? inner
  const [rejections, setRejections] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const single = maxFiles === 1

  const imagesAllowed = !accept?.length || accept.some((a) => a.startsWith('image/') || ['.jpg', '.jpeg', '.png', '.webp', '.heic'].includes(a))
  const canPaste = typeof navigator !== 'undefined' && Boolean(navigator.clipboard?.read)
  const shown = sources.filter((s) => (s === 'camera' ? imagesAllowed : s === 'paste' ? canPaste : true))

  const commit = (next: File[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const add = async (incoming: File[], from: string) => {
    if (disabled || !incoming.length) return
    const { accepted, rejected } = await checkFiles(incoming, { accept, maxSize, minSize, checkContent, maxFiles: single ? undefined : maxFiles }, single ? [] : files)
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
    onFilesSelected?.(accepted, rejected)
    if (!accepted.length) return
    if (single) files.forEach(releaseObjectUrl)
    commit(single ? accepted.slice(0, 1) : [...files, ...accepted])
    setAnnouncement(`${accepted.map((f) => f.name).join(', ')} added from ${from}`)
  }

  const paste = async () => {
    try {
      const items = await navigator.clipboard.read()
      const pasted: File[] = []
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith('image/') || t === 'application/pdf')
        if (type) {
          const blob = await item.getType(type)
          pasted.push(new File([blob], `pasted-${Date.now()}.${type.split('/')[1].replace('jpeg', 'jpg')}`, { type }))
        }
      }
      if (pasted.length) await add(pasted, 'clipboard')
      else setRejections(['The clipboard has no image or PDF'])
    } catch {
      setRejections(['Paste was blocked. Allow clipboard access or use Browse.'])
    }
  }

  const remove = (file: File) => {
    releaseObjectUrl(file)
    commit(files.filter((f) => f !== file))
    setRejections([])
    setAnnouncement(`${file.name} removed`)
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void add(Array.from(event.dataTransfer.files), 'drop')
  }
  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) onBlur?.()
  }

  const showError = rejections.length > 0 || Boolean(error)
  const message = rejections.length ? rejections : error && error !== true ? error : helperText
  const rules = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)}`, !single && `max ${maxFiles} files`].filter(Boolean).join(' · ')
  const full = !single && files.length >= maxFiles

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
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
        role="group"
        aria-labelledby={label != null ? `${id}-label` : undefined}
        aria-describedby={`${id}-rules${message ? ` ${id}-message` : ''}`}
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setDragging(false)}
        onDrop={onDrop}
        className={cn('flex flex-col gap-3 rounded-lg border p-3 transition-colors', dragging ? 'border-blue-600 bg-blue-50' : showError ? 'border-red-600' : 'border-slate-300')}
      >
        {!full && (
          <div className="flex flex-wrap items-center gap-2">
            {shown.map((source, index) => {
              const common = { disabled, ref: index === 0 ? ref : undefined, className: sourceButton }
              if (source === 'browse')
                return (
                  <button key={source} type="button" {...common} onClick={() => browseRef.current?.click()}>
                    <HiFolderOpen aria-hidden="true" className="size-4 text-slate-500" />
                    {files.length && single ? 'Choose another' : 'Browse files'}
                  </button>
                )
              if (source === 'camera')
                return (
                  <button key={source} type="button" {...common} onClick={() => cameraRef.current?.click()}>
                    <HiCamera aria-hidden="true" className="size-4 text-slate-500" />
                    Take a photo
                  </button>
                )
              return (
                <button key={source} type="button" {...common} onClick={() => void paste()}>
                  <HiClipboardDocument aria-hidden="true" className="size-4 text-slate-500" />
                  Paste
                </button>
              )
            })}
            <span id={`${id}-rules`} className="text-xs text-slate-500">
              {dragging ? 'Drop to add' : `or drop here${rules ? ` · ${rules}` : ''}`}
            </span>
          </div>
        )}
        {files.length > 0 && (
          <ul className="flex flex-col gap-2">
            {files.map((file) => (
              <li key={`${file.name}-${file.lastModified}`} className="flex items-center gap-3">
                <FileThumbnail file={file} size="lg" showBadge />
                <span className="min-w-0 flex-1">
                  <span title={file.name} className="block truncate text-sm font-medium text-slate-800">
                    {file.name}
                  </span>
                  <span className="block text-[13px] text-slate-500">{formatBytes(file.size)}</span>
                </span>
                <button type="button" aria-label={`Remove ${file.name}`} disabled={disabled} onClick={() => remove(file)} className="inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600">
                  <HiXMark aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <input ref={browseRef} type="file" accept={accept?.join(',')} multiple={!single} onChange={(e) => { void add(Array.from(e.target.files ?? []), 'your device'); e.target.value = '' }} tabIndex={-1} aria-hidden="true" className="hidden" />
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={(e) => { void add(Array.from(e.target.files ?? []), 'the camera'); e.target.value = '' }} tabIndex={-1} aria-hidden="true" className="hidden" />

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
