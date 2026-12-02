/*
  The browser's own file input, styled, with validation and a clear button.
  Usage:
    <FileInput label="Career summary" accept={['.pdf', '.docx']} maxSize={2 * MB} value={files} onChange={setFiles} />
    <FileInput label="Photos" multiple maxFiles={3} accept={['image/*']} />
    // React Hook Form (value is File[]):
    <Controller name="careerSummary" control={control} render={({ field, fieldState }) => (
      <FileInput label="Career summary" {...field} error={fieldState.error?.message} />
    )} />
  - Real <input type="file">: keyboard, screen readers and phone pickers work as usual.
  - Invalid files are rejected one by one with the reason; valid ones are kept.
  - The same file can be chosen again after clearing.
*/
import { useEffect, useId, useRef, useState, type ChangeEvent, type ReactNode, type Ref } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { checkFiles, describeAccept, formatBytes, type RejectedFile } from '@/lib/files'

export type FileInputProps = {
  label?: ReactNode
  required?: boolean
  optional?: boolean
  helperText?: ReactNode
  error?: ReactNode
  /** Extensions / MIME types, e.g. ['.pdf', '.docx'] or ['image/*']. */
  accept?: string[]
  maxSize?: number
  minSize?: number
  multiple?: boolean
  /** Most files when multiple. */
  maxFiles?: number
  /** Check the real type from the file's bytes. Default true. */
  checkContent?: boolean
  value?: File[]
  onChange?: (files: File[]) => void
  onBlur?: () => void
  /** Called after each pick with the accepted and rejected files. */
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  name?: string
  id?: string
  disabled?: boolean
  size?: 'sm' | 'md'
  ref?: Ref<HTMLInputElement>
  className?: string
}

export function FileInput({
  label,
  required = false,
  optional = false,
  helperText,
  error,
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
  name,
  id: idProp,
  disabled = false,
  size = 'md',
  ref,
  className,
}: FileInputProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [inner, setInner] = useState<File[]>([])
  const files = value ?? inner
  const [rejections, setRejections] = useState<string[]>([])

  // The native input can't show a value set from outside: clear it when the value is emptied.
  useEffect(() => {
    if (!files.length && inputRef.current) inputRef.current.value = ''
  }, [files.length])

  const commit = (next: File[]) => {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }

  const handleChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(event.target.files ?? [])
    if (!picked.length) return // the user pressed Cancel: keep what was chosen
    const { accepted, rejected } = await checkFiles(picked, { accept, maxSize, minSize, checkContent, maxFiles: multiple ? maxFiles : undefined })
    const kept = multiple ? accepted : accepted.slice(0, 1)
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ')}`))
    onFilesSelected?.(accepted, rejected)
    commit(kept)
    if (!kept.length) event.target.value = ''
  }

  const clear = () => {
    commit([])
    setRejections([])
    if (inputRef.current) {
      inputRef.current.value = ''
      inputRef.current.focus()
    }
  }

  const showError = rejections.length > 0 || Boolean(error)
  const hint = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)}`, multiple && maxFiles != null && `max ${maxFiles} files`].filter(Boolean).join(' · ')
  const message = rejections.length ? rejections : error && error !== true ? error : (helperText ?? hint)
  const messageId = `${id}-message`

  return (
    <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <label htmlFor={id} className="text-sm font-medium text-slate-800">
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </label>
      )}
      <div className={cn('flex items-center gap-1 rounded-md border bg-white pr-1', showError ? 'border-red-600' : 'border-slate-300 focus-within:border-blue-600', disabled && 'opacity-60')}>
        <input
          ref={(el) => {
            inputRef.current = el
            if (typeof ref === 'function') ref(el)
            else if (ref) ref.current = el
          }}
          id={id}
          name={name}
          type="file"
          accept={accept?.join(',')}
          multiple={multiple}
          required={required}
          disabled={disabled}
          aria-invalid={showError || undefined}
          aria-describedby={message ? messageId : undefined}
          onChange={(e) => void handleChange(e)}
          onBlur={onBlur}
          className={cn(
            'min-w-0 flex-1 cursor-pointer text-slate-600 outline-none disabled:cursor-not-allowed',
            'file:mr-3 file:cursor-pointer file:border-0 file:border-r file:border-slate-300 file:bg-slate-50 file:font-medium file:text-slate-700 hover:file:bg-slate-100',
            size === 'sm' ? 'h-9 text-[13px] file:h-9 file:px-3' : 'h-11 text-sm file:h-11 file:px-4',
            'rounded-l-md file:rounded-l-md',
          )}
        />
        {files.length > 0 && !disabled && (
          <button type="button" onClick={clear} aria-label={multiple ? 'Clear the chosen files' : `Clear ${files[0].name}`} className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        )}
      </div>
      {files.length > 0 && (
        <p className="text-xs text-slate-500">
          {files.map((f) => `${f.name} (${formatBytes(f.size)})`).join(', ')}
        </p>
      )}
      {message && (
        <div id={messageId} className={cn('text-[13px] leading-5', showError ? 'text-red-600' : 'text-slate-500')}>
          {Array.isArray(message) ? message.length === 1 ? <p>{message[0]}</p> : <ul className="list-disc pl-4">{message.map((m) => <li key={m}>{m}</li>)}</ul> : <p>{message}</p>}
        </div>
      )}
    </div>
  )
}
