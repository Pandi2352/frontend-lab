/*
  A button that opens the file picker; chosen files show as chips next to it.
  Usage:
    <FileUploadButton label="Cover letter" buttonText="Attach cover letter" accept={['.pdf', '.docx']} maxSize={2 * MB} value={files} onChange={setFiles} />
    <FileUploadButton buttonText="Add photos" multiple maxFiles={4} accept={['image/*']} variant="solid" />
  - Compact: good for optional attachments.
  - Each chip has the name, size, type and a remove button; the same file can be picked again after removing.
*/
import { useId, useRef, useState, type FocusEvent, type ReactNode, type Ref } from 'react'
import { HiPaperClip, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, describeAccept, extensionOf, formatBytes, type RejectedFile } from '@/lib/files'

export type FileUploadButtonProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  buttonText?: ReactNode
  icon?: ReactNode
  variant?: 'outline' | 'solid' | 'ghost'
  size?: 'sm' | 'md'
  accept?: string[]
  maxSize?: number
  minSize?: number
  multiple?: boolean
  maxFiles?: number
  checkContent?: boolean
  value?: File[]
  onChange?: (files: File[]) => void
  onBlur?: () => void
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  /** Spinner on the button (e.g. while the parent uploads). */
  loading?: boolean
  disabled?: boolean
  id?: string
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const variants = {
  outline: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
  solid: 'bg-blue-600 text-white hover:bg-blue-700',
  ghost: 'text-blue-700 hover:bg-blue-50',
}

export function FileUploadButton({
  label,
  required = false,
  optional = false,
  helperText,
  error,
  buttonText = 'Choose file',
  icon = <HiPaperClip />,
  variant = 'outline',
  size = 'md',
  accept,
  maxSize,
  minSize,
  multiple = false,
  maxFiles,
  checkContent,
  value,
  onChange,
  onBlur,
  onFilesSelected,
  loading = false,
  disabled = false,
  id: idProp,
  ref,
  className,
}: FileUploadButtonProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const [inner, setInner] = useState<File[]>([])
  const files = value ?? inner
  const [rejections, setRejections] = useState<string[]>([])
  const [announcement, setAnnouncement] = useState('')
  const max = multiple ? (maxFiles ?? Infinity) : 1
  const full = multiple && files.length >= max

  const commit = (next: File[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const pick = async (list: FileList | null) => {
    const picked = Array.from(list ?? [])
    if (inputRef.current) inputRef.current.value = ''
    if (!picked.length) return
    const { accepted, rejected } = await checkFiles(picked, { accept, maxSize, minSize, checkContent, maxFiles: multiple ? max : undefined }, multiple ? files : [])
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
    onFilesSelected?.(accepted, rejected)
    if (accepted.length) {
      commit(multiple ? [...files, ...accepted] : accepted.slice(0, 1))
      setAnnouncement(`${accepted.map((f) => f.name).join(', ')} attached`)
    }
  }

  const remove = (file: File) => {
    commit(files.filter((f) => f !== file))
    setRejections([])
    setAnnouncement(`${file.name} removed`)
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!rootRef.current?.contains(event.relatedTarget as Node | null)) onBlur?.()
  }

  const showError = rejections.length > 0 || Boolean(error)
  const hint = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)}`, multiple && maxFiles != null && `max ${maxFiles}`].filter(Boolean).join(' · ')
  const message = rejections.length ? rejections : error && error !== true ? error : (helperText ?? hint)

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
      <div className="flex flex-wrap items-center gap-2">
        {!full && (
          <button
            ref={ref}
            id={id}
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || loading}
            aria-labelledby={label != null ? `${id}-label ${id}` : undefined}
            aria-describedby={message ? `${id}-message` : undefined}
            aria-invalid={showError || undefined}
            aria-busy={loading || undefined}
            className={cn(
              'inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60',
              size === 'sm' ? 'h-9 px-3 text-[13px]' : 'h-10 px-4 text-sm',
              variants[variant],
              showError && variant === 'outline' && 'border-red-600',
            )}
          >
            {loading ? (
              <span aria-hidden="true" className="size-4 rounded-full border-2 border-current border-t-transparent motion-safe:animate-spin" />
            ) : (
              <span aria-hidden="true" className="inline-flex [&>svg]:size-4">
                {icon}
              </span>
            )}
            {files.length && !multiple ? 'Change file' : buttonText}
          </button>
        )}
        {files.map((file) => (
          <span key={`${file.name}-${file.lastModified}`} className="inline-flex h-8 max-w-full items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 pr-0.5 pl-2 text-[13px]">
            <span aria-hidden="true" className="text-[10px] font-semibold text-slate-500 uppercase">
              {extensionOf(file.name) || 'file'}
            </span>
            <span title={file.name} className="min-w-0 truncate font-medium text-slate-800">
              {file.name}
            </span>
            <span className="shrink-0 text-slate-500">{formatBytes(file.size)}</span>
            <button type="button" aria-label={`Remove ${file.name}`} disabled={disabled} onClick={() => remove(file)} className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600">
              <HiXMark aria-hidden="true" className="size-3.5" />
            </button>
          </span>
        ))}
      </div>
      <input ref={inputRef} type="file" accept={accept?.join(',')} multiple={multiple} onChange={(e) => void pick(e.target.files)} tabIndex={-1} aria-hidden="true" className="hidden" />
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
