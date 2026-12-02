/*
  Complete upload area built from the file building blocks:
  FileDropzone (pick) + Alert (rejected files) + UploadQueue (in progress) + UploadedFileList (done) + UploadSuccess.
  Usage:
    <FileUploadZone label="Supporting documents" accept={['.pdf', 'image/*']} maxFiles={5} maxSize={10 * MB} value={items} onChange={setItems} />
  - Files in progress sit in the queue panel (pause / resume / cancel / retry all) and move to the list when done.
  - "N files uploaded" message when a batch finishes.
*/
import { useId, useState, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'
import { newUploadItem, releaseObjectUrl, useUploadQueue, type RejectedFile, type UploadItem, type UploadTransport } from '@/lib/files'
import { FileDropzone } from '@/components/form/file-dropzone'
import { Alert } from '@/components/ui/alert'
import { UploadQueue } from '@/components/files/upload-queue'
import { UploadedFileList } from '@/components/files/uploaded-file-list'
import { UploadSuccess } from '@/components/files/upload-success'

export type FileUploadZoneProps = {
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
  value?: UploadItem[]
  onChange?: (items: UploadItem[]) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  onUploaded?: (item: UploadItem) => void
  transport?: UploadTransport
  concurrency?: number
  timeoutMs?: number
  disabled?: boolean
  id?: string
  ref?: Ref<HTMLDivElement>
  className?: string
}

export function FileUploadZone({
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
  onUploaded,
  transport,
  concurrency = 3,
  timeoutMs,
  disabled = false,
  id: idProp,
  ref,
  className,
}: FileUploadZoneProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const [inner, setInner] = useState<UploadItem[]>([])
  const items = value ?? inner
  const [rejected, setRejected] = useState<RejectedFile[]>([])
  const [batch, setBatch] = useState(0)

  const commit = (next: UploadItem[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  const queue = useUploadQueue({ items, onChange: commit, transport, concurrency, timeoutMs, onComplete: onUploaded })

  const pending = items.filter((i) => i.status !== 'success')
  const done = items.filter((i) => i.status === 'success')
  const showSuccess = batch > 0 && pending.length === 0

  const remove = (itemId: string) => {
    releaseObjectUrl(items.find((i) => i.id === itemId)?.file)
    queue.remove(itemId)
  }

  const formError = error && error !== true ? error : null

  return (
    <div
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && onBlur?.()}
      className={cn('flex min-w-0 flex-col gap-2', className)}
    >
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

      {items.length < maxFiles && (
        <FileDropzone
          ref={ref}
          accept={accept}
          maxSize={maxSize}
          minSize={minSize}
          maxFiles={maxFiles}
          checkContent={checkContent}
          existing={items.map((i) => i.file)}
          size={items.length ? 'sm' : 'md'}
          invalid={Boolean(error)}
          disabled={disabled}
          labelledBy={label != null ? `${id}-label` : undefined}
          describedBy={formError || helperText ? `${id}-message` : undefined}
          onFiles={(accepted, rejectedFiles) => {
            setRejected(rejectedFiles)
            onFilesSelected?.(accepted, rejectedFiles)
            if (accepted.length) {
              setBatch(accepted.length)
              commit([...items, ...accepted.map((file) => newUploadItem(file))])
            }
          }}
        />
      )}

      {rejected.length > 0 && (
        <Alert tone="error" title={`${rejected.length} ${rejected.length === 1 ? 'file was' : 'files were'} not added`} onDismiss={() => setRejected([])}>
          <ul className="list-disc pl-4 text-[13px]">
            {rejected.map((r) => (
              <li key={`${r.file.name}-${r.file.lastModified}`}>
                {r.file.name}: {r.reasons.join(', ')}
              </li>
            ))}
          </ul>
        </Alert>
      )}

      <UploadQueue items={pending} onPause={queue.pause} onResume={queue.resume} onCancel={queue.cancel} onRetry={queue.retry} onRemove={remove} />

      {showSuccess && <UploadSuccess count={batch} onDismiss={() => setBatch(0)} autoHideMs={5000} />}

      <UploadedFileList
        items={done}
        hideWhenEmpty
        label="Uploaded files"
        onRemove={remove}
        onRename={(itemId, name) => commit(items.map((i) => (i.id === itemId ? { ...i, name } : i)))}
      />

      {(formError || helperText != null) && (
        <p id={`${id}-message`} className={cn('text-[13px] leading-5', formError ? 'text-red-600' : 'text-slate-500')}>
          {formError ?? helperText}
        </p>
      )}
    </div>
  )
}
