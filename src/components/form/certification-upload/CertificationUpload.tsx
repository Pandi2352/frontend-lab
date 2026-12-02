/*
  Certificate file (PDF, JPG, PNG up to 5 MB) with a preview: image thumbnail or PDF icon, View, Replace, Remove.
  Usage:
    <CertificationUpload value={file} onChange={setFile} />
*/
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode, type Ref } from 'react'
import { HiArrowUpTray, HiDocumentText, HiEye, HiTrash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type CertificationUploadProps = {
  label?: ReactNode
  optional?: boolean
  error?: ReactNode
  value?: File | null
  onChange?: (file: File | null) => void
  onBlur?: () => void
  accept?: string
  maxSize?: number
  disabled?: boolean
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const formatBytes = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`)
const accepts = (file: File, accept: string) =>
  accept.split(',').some((token) => {
    const t = token.trim().toLowerCase()
    return t.startsWith('.') ? file.name.toLowerCase().endsWith(t) : t.endsWith('/*') ? file.type.startsWith(t.slice(0, -1)) : file.type === t
  })

// One preview URL per image file, released when the file is removed or replaced.
const previews = new WeakMap<File, string>()
const previewOf = (file: File) => {
  let url = previews.get(file)
  if (!url) {
    url = URL.createObjectURL(file)
    previews.set(file, url)
  }
  return url
}
const release = (file: File | null | undefined) => {
  const url = file && previews.get(file)
  if (url) URL.revokeObjectURL(url)
  if (file) previews.delete(file)
}

export function CertificationUpload({
  label = 'Certificate document',
  optional = true,
  error,
  value = null,
  onChange,
  onBlur,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSize = 5 * 1024 * 1024,
  disabled = false,
  ref,
  className,
}: CertificationUploadProps) {
  const id = useId()
  const input = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const isImage = value?.type.startsWith('image/')

  const pick = (file?: File) => {
    if (!file || disabled) return
    if (!accepts(file, accept)) return setProblem(`${file.name}: only PDF, JPG or PNG`)
    if (file.size > maxSize) return setProblem(`${file.name}: bigger than ${formatBytes(maxSize)}`)
    setProblem(null)
    release(value)
    onChange?.(file)
  }

  const message = problem ?? (error && error !== true ? error : null)

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && onBlur?.()}>
      <span id={`${id}-label`} className="text-sm font-medium text-slate-800">
        {label}
        {optional && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
      </span>
      <div
        onDragOver={(event: DragEvent) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault()
          setDragging(false)
          pick(event.dataTransfer.files[0])
        }}
        className={cn('flex items-center gap-3 rounded-lg border p-2.5', value ? 'border-solid' : 'border-dashed', dragging ? 'border-blue-600 bg-blue-50' : message ? 'border-red-600' : 'border-slate-300')}
      >
        {/* Preview: the image itself, or a document icon */}
        {value && isImage ? (
          <img src={previewOf(value)} alt={`Preview of ${value.name}`} className="size-14 shrink-0 rounded border border-slate-200 object-cover" />
        ) : (
          <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-500">
            <HiDocumentText className="size-6" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-800">{value ? value.name : dragging ? 'Drop to upload' : 'No file yet'}</p>
          <p className="text-xs text-slate-500">{value ? formatBytes(value.size) : `PDF, JPG or PNG up to ${formatBytes(maxSize)}`}</p>
        </div>
        {value && (
          <button
            type="button"
            onClick={() => {
              const url = URL.createObjectURL(value)
              window.open(url, '_blank', 'noopener,noreferrer')
              setTimeout(() => URL.revokeObjectURL(url), 60_000)
            }}
            aria-label={`View ${value.name}`}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100"
          >
            <HiEye aria-hidden="true" className="size-4" /> View
          </button>
        )}
        <button
          ref={ref}
          type="button"
          onClick={() => input.current?.click()}
          disabled={disabled}
          aria-describedby={`${id}-label`}
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          <HiArrowUpTray aria-hidden="true" className="size-4" />
          {value ? 'Replace' : 'Upload'}
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              release(value)
              onChange?.(null)
            }}
            aria-label={`Remove ${value.name}`}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700"
          >
            <HiTrash aria-hidden="true" className="size-4" />
          </button>
        )}
        <input
          ref={input}
          type="file"
          accept={accept}
          className="hidden"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            pick(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
      {message && <p className="text-[13px] leading-5 text-red-600">{message}</p>}
    </div>
  )
}
