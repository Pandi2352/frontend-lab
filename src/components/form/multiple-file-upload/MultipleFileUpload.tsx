/*
  Upload several files at once: each file is checked on its own and uploads in parallel.
  Usage:
    <MultipleFileUpload label="Mark sheets" accept={['.pdf', '.jpg', '.png']} maxFiles={10} maxSize={5 * MB} value={items} onChange={setItems} />
    // React Hook Form (value is UploadItem[]):
    <Controller name="markSheets" control={control} rules={{ validate: uploadsReady }}
      render={({ field, fieldState }) => <MultipleFileUpload label="Mark sheets" {...field} error={fieldState.error?.message} />} />
  - Invalid files are listed one by one ("x.exe: Programs are not allowed") and can be dismissed; valid ones still upload.
  - Limits: count (maxFiles), size each (maxSize), total size (maxTotalSize), duplicates.
  - 2 uploads at a time (concurrency), the rest wait in the queue. Pause, resume, cancel, retry, retry all.
  - Rename, replace, preview, details and remove per file; counter "3 / 10".
*/
import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiArrowUpTray, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import {
  checkFiles,
  compressImage,
  describeAccept,
  formatBytes,
  newUploadItem,
  releaseObjectUrl,
  useUploadQueue,
  type CompressOptions,
  type RejectedFile,
  type UploadItem,
  type UploadTransport,
} from '@/lib/files'
import { UploadedFileList } from '@/components/files/uploaded-file-list'
import { UploadLoading } from '@/components/files/upload-loading'

export type MultipleFileUploadProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  accept?: string[]
  maxSize?: number
  minSize?: number
  maxFiles?: number
  /** All files together. */
  maxTotalSize?: number
  checkContent?: boolean
  compressImages?: boolean | CompressOptions
  value?: UploadItem[]
  onChange?: (items: UploadItem[]) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  onUploaded?: (item: UploadItem) => void
  transport?: UploadTransport
  concurrency?: number
  timeoutMs?: number
  dropzoneText?: ReactNode
  disabled?: boolean
  id?: string
  ref?: Ref<HTMLDivElement>
  className?: string
}

export function MultipleFileUpload({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  accept,
  maxSize,
  minSize,
  maxFiles = 10,
  maxTotalSize,
  checkContent,
  compressImages,
  value,
  onChange,
  onBlur,
  onFilesSelected,
  onUploaded,
  transport,
  concurrency = 2,
  timeoutMs,
  dropzoneText,
  disabled = false,
  id: idProp,
  ref,
  className,
}: MultipleFileUploadProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState<UploadItem[]>([])
  const items = value ?? inner
  const [rejections, setRejections] = useState<string[]>([])
  const [preparing, setPreparing] = useState<{ stage: 'checking' | 'compressing'; count: number } | null>(null)
  const [dragging, setDragging] = useState(false)

  const commit = (next: UploadItem[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  const queue = useUploadQueue({ items, onChange: commit, transport, concurrency, timeoutMs, onComplete: onUploaded })
  const full = items.length >= maxFiles
  const totalSize = items.reduce((sum, i) => sum + i.file.size, 0)

  const add = async (incoming: File[]) => {
    if (disabled || !incoming.length) return
    setPreparing({ stage: 'checking', count: incoming.length })
    const existing = items.map((i) => i.file)
    const { accepted, rejected } = await checkFiles(incoming, { accept, maxSize, minSize, checkContent, maxFiles }, existing)

    // Total size: add files until the limit, reject the rest.
    let room = maxTotalSize != null ? maxTotalSize - totalSize : Infinity
    const fits: File[] = []
    for (const file of accepted) {
      if (file.size <= room) {
        fits.push(file)
        room -= file.size
      } else rejected.push({ file, reasons: [`Total size would be over ${formatBytes(maxTotalSize!)}`] })
    }
    onFilesSelected?.(fits, rejected)

    let ready = fits
    if (compressImages && fits.some((f) => f.type.startsWith('image/'))) {
      setPreparing({ stage: 'compressing', count: fits.filter((f) => f.type.startsWith('image/')).length })
      ready = await Promise.all(fits.map((f) => (f.type.startsWith('image/') ? compressImage(f, compressImages === true ? {} : compressImages) : f)))
    }
    setPreparing(null)
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
    if (ready.length) commit([...items, ...ready.map((file, i) => newUploadItem(file, file !== fits[i] ? fits[i].size : undefined))])
  }

  const remove = (itemId: string) => {
    const item = items.find((i) => i.id === itemId)
    queue.remove(itemId)
    releaseObjectUrl(item?.file)
  }

  const replace = async (itemId: string, file: File) => {
    const others = items.filter((i) => i.id !== itemId).map((i) => i.file)
    const { accepted, rejected } = await checkFiles([file], { accept, maxSize, minSize, checkContent }, others)
    if (!accepted[0]) {
      setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')} (not replaced)`))
      return
    }
    const old = items.find((i) => i.id === itemId)
    queue.cancel(itemId)
    releaseObjectUrl(old?.file)
    setRejections([])
    commit(items.map((i) => (i.id === itemId ? newUploadItem(accepted[0]) : i)))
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

  const showError = Boolean(error)
  const formError = error && error !== true ? error : null
  const rules = [
    accept?.length && describeAccept(accept),
    maxSize != null && `up to ${formatBytes(maxSize)} each`,
    `max ${maxFiles} files`,
    maxTotalSize != null && `${formatBytes(maxTotalSize)} total`,
  ]
    .filter(Boolean)
    .join(' · ')

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('flex min-w-0 flex-col gap-2', className)}>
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
            {items.length} / {maxFiles}
          </span>
        </div>
      )}

      {!full &&
        (preparing ? (
          <UploadLoading stage={preparing.stage} count={preparing.count} variant="block" />
        ) : (
          <div
            ref={ref}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={label != null ? `${id}-label` : undefined}
            aria-describedby={`${id}-rules${formError || helperText ? ` ${id}-message` : ''}`}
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
              'flex items-center gap-3 rounded-lg border border-dashed px-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
              items.length ? 'py-3' : 'py-5',
              disabled ? 'cursor-not-allowed opacity-60' : dragging ? 'cursor-copy border-blue-600 bg-blue-50' : showError ? 'cursor-pointer border-red-600' : 'cursor-pointer border-slate-300 hover:border-slate-400 hover:bg-slate-50',
            )}
          >
            <HiArrowUpTray aria-hidden="true" className={cn('size-5 shrink-0', dragging ? 'text-blue-700' : 'text-slate-500')} />
            <div className="min-w-0">
              <p className="text-sm text-slate-700">
                {dragging ? (
                  <span className="font-medium text-blue-700">Drop to upload</span>
                ) : (
                  (dropzoneText ?? (
                    <>
                      <span className="font-medium text-blue-700">{items.length ? 'Add more files' : 'Upload files'}</span> or drag them here
                    </>
                  ))
                )}
              </p>
              <p id={`${id}-rules`} className="text-xs text-slate-500">
                {rules}
              </p>
            </div>
          </div>
        ))}
      <input ref={inputRef} type="file" multiple accept={accept?.join(',')} onChange={(e) => { void add(Array.from(e.target.files ?? [])); e.target.value = '' }} tabIndex={-1} aria-hidden="true" className="hidden" />

      {rejections.length > 0 && (
        <div role="alert" className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-700">
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {rejections.length} {rejections.length === 1 ? 'file was' : 'files were'} not added
            </p>
            <ul className="list-disc pl-4">
              {rejections.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <button type="button" aria-label="Dismiss" onClick={() => setRejections([])} className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-red-700 hover:bg-red-100">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      <UploadedFileList
        items={items}
        hideWhenEmpty
        label={typeof label === 'string' ? label : 'Files'}
        onRemove={remove}
        onRetry={queue.retry}
        onCancel={queue.cancel}
        onPause={queue.pause}
        onResume={queue.resume}
        onRename={(itemId, name) => commit(items.map((i) => (i.id === itemId ? { ...i, name } : i)))}
        onReplace={(itemId, file) => void replace(itemId, file)}
        replaceAccept={accept}
      />

      {(formError || helperText != null) && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', formError ? 'text-red-600' : 'text-slate-500')}>
          {formError ?? helperText}
        </p>
      )}
    </div>
  )
}
