/*
  Experience certificate upload: one file (PDF, JPG or PNG), checked for type and size.
  Drop it on the row or choose it; then View, Replace or Remove.
  Usage:
    <ExperienceCertificateUpload value={file} onChange={setFile} />
    <ExperienceCertificateUpload required maxSize={2 * 1024 * 1024} error={errors.experienceCertificate?.message} />
*/
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode, type Ref } from 'react'
import { HiArrowUpTray, HiCheckCircle, HiDocumentText, HiEye, HiTrash } from 'react-icons/hi2'
import { IconAddon } from '@/components/ui/icon-addon'
import { cn } from '@/lib/cn'

export type ExperienceCertificateUploadProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  /** Small text under the label. */
  description?: ReactNode
  error?: ReactNode
  value?: File | null
  onChange?: (file: File | null) => void
  onBlur?: () => void
  /** Allowed types. Default PDF, JPG, PNG. */
  accept?: string
  /** Biggest file in bytes. Default 5 MB. */
  maxSize?: number
  disabled?: boolean
  /** Ref to the choose / replace button (React Hook Form focus). */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const formatBytes = (bytes: number) =>
  bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, '')} MB`

const accepts = (file: File, accept: string) =>
  accept.split(',').some((token) => {
    const t = token.trim().toLowerCase()
    return t.startsWith('.') ? file.name.toLowerCase().endsWith(t) : t.endsWith('/*') ? file.type.startsWith(t.slice(0, -1)) : file.type === t
  })

/** Opens the file in a new tab; the temporary URL is released a minute later. */
function viewFile(file: File) {
  const url = URL.createObjectURL(file)
  window.open(url, '_blank', 'noopener,noreferrer')
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}

export function ExperienceCertificateUpload({
  label = 'Experience certificate',
  required = false,
  optional = false,
  description = 'From your current or last employer',
  error,
  value = null,
  onChange,
  onBlur,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSize = 5 * 1024 * 1024,
  disabled = false,
  ref,
  className,
}: ExperienceCertificateUploadProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)

  const pick = (file: File | undefined) => {
    if (!file || disabled) return
    if (!accepts(file, accept)) return setProblem(`${file.name}: only PDF, JPG or PNG`)
    if (file.size > maxSize) return setProblem(`${file.name}: bigger than ${formatBytes(maxSize)}`)
    setProblem(null)
    onChange?.(file)
  }

  const message = problem ?? (error && error !== true ? error : null)
  const isError = Boolean(problem || error)

  return (
    <div
      className={cn('flex min-w-0 flex-col gap-1.5', className)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) onBlur?.()
      }}
    >
      <div
        onDragOver={(event: DragEvent) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event: DragEvent) => {
          event.preventDefault()
          setDragging(false)
          pick(event.dataTransfer.files[0])
        }}
        className={cn(
          'flex flex-wrap items-center gap-3 rounded-lg border p-3 transition-colors',
          value ? 'border-solid' : 'border-dashed',
          dragging ? 'border-blue-600 bg-blue-50' : isError ? 'border-red-600' : 'border-slate-300',
          disabled && 'opacity-60',
        )}
      >
        <IconAddon icon={value ? <HiCheckCircle /> : <HiDocumentText />} color={value ? 'green' : isError ? 'red' : 'slate'} />
        <div className="min-w-0 flex-1">
          <p id={`${id}-label`} className="text-sm font-medium text-slate-800">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
            {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
          </p>
          <p className="truncate text-xs text-slate-500">
            {value ? `${value.name} · ${formatBytes(value.size)}` : dragging ? 'Drop to upload' : `${description} · PDF, JPG or PNG up to ${formatBytes(maxSize)}`}
          </p>
        </div>

        <div className="flex items-center gap-1">
          {value && (
            <button
              type="button"
              onClick={() => viewFile(value)}
              aria-label={`View ${value.name}`}
              className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiEye aria-hidden="true" className="size-4" /> View
            </button>
          )}
          <button
            ref={ref}
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled}
            aria-describedby={`${id}-label`}
            className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed"
          >
            <HiArrowUpTray aria-hidden="true" className="size-4" />
            {value ? 'Replace' : 'Choose file'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange?.(null)
                setProblem(null)
              }}
              disabled={disabled}
              aria-label={`Remove ${value.name}`}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiTrash aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          tabIndex={-1}
          aria-hidden="true"
          className="hidden"
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            pick(event.target.files?.[0])
            event.target.value = ''
          }}
        />
      </div>
      {message != null && <p className={cn('text-[13px] leading-5', isError ? 'text-red-600' : 'text-slate-500')}>{message}</p>}
      <span aria-live="polite" className="sr-only">
        {value ? `${value.name} added` : ''}
      </span>
    </div>
  )
}
