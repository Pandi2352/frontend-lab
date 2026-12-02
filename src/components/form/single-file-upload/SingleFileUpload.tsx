/*
  Upload one file right away, with progress, preview and all file actions.
  Usage:
    <SingleFileUpload label="Resume" required accept={['.pdf', '.doc', '.docx']} maxSize={5 * MB} value={item} onChange={setItem} />
    // React Hook Form (value is UploadItem | null). Block "Next" until the upload is done:
    <Controller name="resume" control={control}
      rules={{ validate: (item) => (item ? uploadsReady([item]) : 'Upload your resume') }}
      render={({ field, fieldState }) => <SingleFileUpload label="Resume" required {...field} error={fieldState.error?.message} />} />
  - Drop, click, keyboard or paste. Checked before uploading (type, real content, size, empty).
  - Progress with speed and time left; pause / resume (chunked), cancel, retry, timeout.
  - Replace keeps the old file if the new one is not valid. Rename, download, preview, details.
  - Images can be compressed / resized before upload (`compressImages`).
  - Pass your own `transport` (e.g. uploadWithXhr('/api/upload')); default is the mock server.
*/
import { useId, useRef, useState, type ClipboardEvent, type DragEvent, type FocusEvent, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import { HiArrowUpTray } from 'react-icons/hi2'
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
import { UploadedFileCard } from '@/components/files/uploaded-file-card'
import { UploadLoading } from '@/components/files/upload-loading'

export type SingleFileUploadProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  accept?: string[]
  maxSize?: number
  minSize?: number
  checkContent?: boolean
  /** Shrink images before upload. true = defaults (1600 px, 82% quality). */
  compressImages?: boolean | CompressOptions
  value?: UploadItem | null
  onChange?: (item: UploadItem | null) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  /** Called when the upload finished well. */
  onUploaded?: (item: UploadItem) => void
  transport?: UploadTransport
  timeoutMs?: number
  /** Main text in the drop area. */
  dropzoneText?: ReactNode
  disabled?: boolean
  id?: string
  ref?: Ref<HTMLDivElement>
  className?: string
}

export function SingleFileUpload({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  accept,
  maxSize,
  minSize,
  checkContent,
  compressImages,
  value,
  onChange,
  onBlur,
  onFilesSelected,
  onUploaded,
  transport,
  timeoutMs,
  dropzoneText,
  disabled = false,
  id: idProp,
  ref,
  className,
}: SingleFileUploadProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState<UploadItem | null>(null)
  const item = value !== undefined ? value : inner
  const [rejections, setRejections] = useState<string[]>([])
  const [preparing, setPreparing] = useState<'checking' | 'compressing' | null>(null)
  const [dragging, setDragging] = useState(false)

  const commit = (next: UploadItem | null) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  const queue = useUploadQueue({ items: item ? [item] : [], onChange: (items) => commit(items[0] ?? null), transport, timeoutMs, onComplete: onUploaded })

  const take = async (file: File | undefined) => {
    if (!file || disabled) return
    setPreparing('checking')
    const { accepted, rejected } = await checkFiles([file], { accept, maxSize, minSize, checkContent })
    onFilesSelected?.(accepted, rejected)
    if (!accepted[0]) {
      setPreparing(null)
      setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
      return // the old file (if any) stays
    }
    let chosen = accepted[0]
    if (compressImages && chosen.type.startsWith('image/')) {
      setPreparing('compressing')
      chosen = await compressImage(chosen, compressImages === true ? {} : compressImages)
    }
    setPreparing(null)
    setRejections([])
    if (item) {
      queue.cancel(item.id)
      releaseObjectUrl(item.file)
    }
    commit(newUploadItem(chosen, chosen !== accepted[0] ? accepted[0].size : undefined))
  }

  const remove = () => {
    if (!item) return
    queue.remove(item.id)
    releaseObjectUrl(item.file)
    commit(null)
    requestAnimationFrame(() => rootRef.current?.querySelector<HTMLElement>('[data-dropzone]')?.focus())
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void take(event.dataTransfer.files[0])
  }
  const onPaste = (event: ClipboardEvent<HTMLDivElement>) => {
    if (event.clipboardData.files[0]) {
      event.preventDefault()
      void take(event.clipboardData.files[0])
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
  const rules = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)}`].filter(Boolean).join(' · ')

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

      {preparing ? (
        <UploadLoading stage={preparing} variant="block" />
      ) : item ? (
        <div ref={ref} tabIndex={-1} className="outline-none">
          <UploadedFileCard
            item={item}
            className={showError ? 'border-red-600' : undefined}
            onRemove={remove}
            onRetry={() => queue.retry(item.id)}
            onCancel={() => queue.cancel(item.id)}
            onPause={() => queue.pause(item.id)}
            onResume={() => queue.resume(item.id)}
            onRename={(name) => commit({ ...item, name })}
            onReplace={(file) => void take(file)}
            replaceAccept={accept}
          />
        </div>
      ) : (
        <div
          ref={ref}
          data-dropzone
          role="button"
          tabIndex={disabled ? -1 : 0}
          aria-labelledby={label != null ? `${id}-label` : undefined}
          aria-describedby={`${id}-rules${message ? ` ${id}-message` : ''}`}
          aria-invalid={showError || undefined}
          aria-disabled={disabled || undefined}
          aria-required={required || undefined}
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
            'flex items-center gap-3 rounded-lg border border-dashed px-4 py-4 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
            disabled ? 'cursor-not-allowed opacity-60' : dragging ? 'cursor-copy border-blue-600 bg-blue-50' : showError ? 'cursor-pointer border-red-600 hover:bg-slate-50' : 'cursor-pointer border-slate-300 hover:border-slate-400 hover:bg-slate-50',
          )}
        >
          <span aria-hidden="true" className={cn('flex size-9 shrink-0 items-center justify-center rounded-full', dragging ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600')}>
            <HiArrowUpTray className="size-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm text-slate-700">
              {dragging ? (
                <span className="font-medium text-blue-700">Drop to upload</span>
              ) : (
                (dropzoneText ?? (
                  <>
                    <span className="font-medium text-blue-700">Upload a file</span> or drag it here
                  </>
                ))
              )}
            </p>
            <p id={`${id}-rules`} className="text-xs text-slate-500">
              {rules || 'Any file'} · or paste
            </p>
          </div>
        </div>
      )}
      <input ref={inputRef} type="file" accept={accept?.join(',')} onChange={(e) => { void take(e.target.files?.[0]); e.target.value = '' }} tabIndex={-1} aria-hidden="true" className="hidden" />

      {message && (
        <div id={`${id}-message`} className={cn('text-[13px] leading-5', showError ? 'text-red-600' : 'text-slate-500')}>
          {Array.isArray(message) ? <p>{message.join('; ')}</p> : <p>{message}</p>}
        </div>
      )}
      <span aria-live="polite" className="sr-only">
        {item?.status === 'success' ? `${item.name} uploaded` : item?.status === 'error' ? `${item.name} failed to upload` : ''}
      </span>
    </div>
  )
}
