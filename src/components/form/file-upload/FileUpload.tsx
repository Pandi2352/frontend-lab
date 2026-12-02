/*
  Main reusable file field: drag & drop, browse or paste. All rules come from props.
  Checks type (extension + MIME + real content), size (min / max), empty files, count and duplicates;
  each invalid file gets its own message. Images can be cropped or compressed.
  Usage:
    <FileUpload accept={['.pdf', '.doc', '.docx']} maxSize={5 * 1024 * 1024} maxFiles={1} multiple={false} onFilesSelected={handleFiles} />
    <FileUpload label="Profile photo" accept=".jpg,.jpeg,.png,.webp" maxSize={2 * 1024 * 1024} crop={{ aspect: 1, shape: 'round' }} />
    <FileUpload label="Documents" accept=".pdf,.docx" maxFiles={5} maxSize={10 * 1024 * 1024} />
    // React Hook Form (value is File[]):
    <Controller name="files" control={control} render={({ field, fieldState }) => (
      <FileUpload label="Documents" {...field} error={fieldState.error?.message} />
    )} />
*/
import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type ClipboardEvent,
  type DragEvent,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from 'react'
import { HiArrowDownTray, HiArrowUpTray, HiDocument, HiPencilSquare, HiTrash, HiXMark } from 'react-icons/hi2'
import { ImageCropper } from '@/components/form/image-cropper'
import { cn } from '@/lib/cn'
import { checkFiles, compressImage, describeAccept as describeAcceptList, downloadFile, formatBytes, type CompressOptions, type RejectedFile } from '@/lib/files'

export type FileUploadProps = {
  label?: ReactNode
  /** Hide the label visually (still read by screen readers). */
  hideLabel?: boolean
  required?: boolean
  /** Shows "(optional)" after the label. */
  optional?: boolean
  helperText?: ReactNode
  /** Error message below. `true` = red border without text. */
  error?: ReactNode
  /** Allowed types: ['.pdf', '.docx'], ['image/*'], or the attribute string ".jpg,.png". */
  accept?: string | string[]
  /** Name of the allowed types in messages, e.g. "JPG or PNG". Default: made from accept. */
  acceptLabel?: string
  /** Biggest file size in bytes. */
  maxSize?: number
  /** Smallest file size in bytes (e.g. reject tiny placeholder files). */
  minSize?: number
  /** Allow several files. Default false (or true when maxFiles > 1). */
  multiple?: boolean
  /** How many files. Default 1, or 10 with `multiple`. 1 replaces the file on a new pick. */
  maxFiles?: number
  /** Check the real type from the file's first bytes. Default true. */
  checkContent?: boolean
  /** Shrink images before adding them. true = 1600 px, 82% quality. */
  compressImages?: boolean | CompressOptions
  /** Called after every pick with the files that passed and the ones that did not. */
  onFilesSelected?: (accepted: File[], rejected: RejectedFile[]) => void
  /** Controlled list of files. */
  value?: File[]
  defaultValue?: File[]
  onChange?: (files: File[]) => void
  /** Called when focus leaves the component. */
  onBlur?: () => void
  /** Images go through the cropper first. */
  crop?: { aspect?: number; shape?: 'rect' | 'round'; outputSize?: number }
  /** Main text in the drop area. */
  dropzoneText?: ReactNode
  id?: string
  disabled?: boolean
  /** Ref to the drop area (React Hook Form focuses it on error). */
  ref?: Ref<HTMLDivElement>
  className?: string
}

const isImage = (file: File) => file.type.startsWith('image/')

// Preview URLs, one per File. Removed files have their URL released.
const previewUrls = new WeakMap<File, string>()
function previewUrl(file: File) {
  let url = previewUrls.get(file)
  if (!url) {
    url = URL.createObjectURL(file)
    previewUrls.set(file, url)
  }
  return url
}
function releasePreview(file: File) {
  const url = previewUrls.get(file)
  if (url) URL.revokeObjectURL(url)
  previewUrls.delete(file)
}

const smallButton =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50'

export function FileUpload({
  label,
  hideLabel = false,
  required = false,
  optional = false,
  helperText,
  error,
  accept,
  acceptLabel,
  maxSize,
  minSize,
  multiple,
  maxFiles: maxFilesProp,
  checkContent,
  compressImages,
  onFilesSelected,
  value,
  defaultValue = [],
  onChange,
  onBlur,
  crop,
  dropzoneText,
  id: idProp,
  disabled = false,
  ref,
  className,
}: FileUploadProps) {
  const autoId = useId()
  const id = idProp ?? autoId
  const labelId = `${id}-label`
  const hintId = `${id}-hint`
  const messageId = `${id}-message`
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  const [innerFiles, setInnerFiles] = useState<File[]>(defaultValue)
  const files = value !== undefined ? value : innerFiles
  const [rejections, setRejections] = useState<string[]>([])
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  // Images waiting for the cropper, and which existing file is being re-cropped.
  const [cropQueue, setCropQueue] = useState<File[]>([])
  const [editIndex, setEditIndex] = useState<number | null>(null)

  const acceptList = accept == null ? undefined : Array.isArray(accept) ? accept : accept.split(',').map((a) => a.trim()).filter(Boolean)
  const maxFiles = maxFilesProp ?? (multiple ? 10 : 1)
  const single = maxFiles === 1
  const typeText = acceptLabel ?? describeAcceptList(acceptList)
  const [busy, setBusy] = useState(false)
  const canAddMore = single || files.length < maxFiles

  const commit = (next: File[]) => {
    files.filter((file) => !next.includes(file)).forEach(releasePreview)
    if (value === undefined) setInnerFiles(next)
    onChange?.(next)
  }

  const addFiles = async (incoming: File[]) => {
    if (disabled || incoming.length === 0) return
    setBusy(true)
    const { accepted, rejected } = await checkFiles(
      single ? incoming.slice(0, 1) : incoming,
      { accept: acceptList, maxSize, minSize, checkContent, maxFiles: single ? undefined : maxFiles },
      single ? [] : files,
    )
    onFilesSelected?.(accepted, rejected)
    setRejections(rejected.map((r) => `${r.file.name}: ${r.reasons.join(', ').toLowerCase()}`))
    let toAdd = single ? accepted.slice(0, 1) : accepted
    if (compressImages && !crop) toAdd = await Promise.all(toAdd.map((f) => (isImage(f) ? compressImage(f, compressImages === true ? {} : compressImages) : f)))
    setBusy(false)
    if (toAdd.length === 0) return

    // Images go to the cropper first, other files are added right away.
    const toCrop = crop ? toAdd.filter(isImage) : []
    const direct = toAdd.filter((file) => !toCrop.includes(file))
    if (direct.length) {
      commit(single ? direct : [...files, ...direct])
      setAnnouncement(`${direct.map((f) => f.name).join(', ')} added`)
    }
    if (toCrop.length) {
      setEditIndex(null)
      setCropQueue(toCrop)
    }
  }

  const finishCrop = (cropped: File) => {
    if (editIndex != null) {
      commit(files.map((file, i) => (i === editIndex ? cropped : file)))
    } else {
      commit(single ? [cropped] : [...files, cropped])
    }
    setAnnouncement(`${cropped.name} added`)
    setEditIndex(null)
    setCropQueue((queue) => queue.slice(1))
  }

  const cancelCrop = () => {
    setEditIndex(null)
    setCropQueue((queue) => queue.slice(1))
  }

  const remove = (index: number) => {
    const removed = files[index]
    commit(files.filter((_, i) => i !== index))
    setRejections([])
    setAnnouncement(`${removed.name} removed`)
    rootRef.current?.querySelector<HTMLElement>('[data-dropzone]')?.focus()
  }

  const recrop = (index: number) => {
    setEditIndex(index)
    setCropQueue([files[index]])
  }

  const openPicker = () => !disabled && inputRef.current?.click()

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    void addFiles(Array.from(event.target.files ?? []))
    event.target.value = '' // so picking the same file again still fires change
  }

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    void addFiles(Array.from(event.dataTransfer.files))
  }

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    if (!disabled) setDragging(true)
  }

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false)
  }

  // Paste an image from the clipboard (e.g. a screenshot) while the drop area has focus.
  const handlePaste = (event: ClipboardEvent<HTMLDivElement>) => {
    const pasted = Array.from(event.clipboardData.files)
    if (pasted.length) {
      event.preventDefault()
      void addFiles(pasted)
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      openPicker()
    }
  }

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (rootRef.current?.contains(event.relatedTarget as Node | null)) return
    if (cropQueue.length) return // focus moved into the crop popup
    onBlur?.()
  }

  // Message below. Own problems (wrong type, too big) first, then the form's error, then help.
  const showError = rejections.length > 0 || Boolean(error)
  const formError = error && error !== true ? error : null
  const hint = [typeText !== 'any file' && typeText, maxSize != null && `up to ${formatBytes(maxSize)}`, minSize != null && `at least ${formatBytes(minSize)}`, !single && `max ${maxFiles} files`]
    .filter(Boolean)
    .join(' · ')

  const singleImage = single && files[0] && isImage(files[0]) ? files[0] : null
  const round = crop?.shape === 'round'

  return (
    <div ref={rootRef} onBlur={handleBlur} className={cn('flex min-w-0 flex-col gap-1.5', className)}>
      {label != null && (
        <span id={labelId} className={cn('text-sm font-medium text-slate-800', hideLabel && 'sr-only')}>
          {label}
          {required && (
            <span aria-hidden="true" className="ml-0.5 text-red-600">
              *
            </span>
          )}
          {optional && !required && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
        </span>
      )}

      {/* One image: big preview with Edit / Replace / Remove */}
      {singleImage ? (
        <div className={cn('flex items-center gap-4 rounded-lg border p-3', showError ? 'border-red-600' : 'border-slate-300')}>
          <img
            src={previewUrl(singleImage)}
            alt={`Preview of ${singleImage.name}`}
            className={cn('size-24 shrink-0 border border-slate-200 object-cover', round ? 'rounded-full' : 'rounded-md')}
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-800">{singleImage.name}</p>
            <p className="text-[13px] text-slate-500">{formatBytes(singleImage.size)}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {crop && (
                <button type="button" onClick={() => recrop(0)} disabled={disabled} className={cn(smallButton, 'text-slate-700 hover:bg-slate-100')}>
                  <HiPencilSquare aria-hidden="true" className="size-4" />
                  Edit
                </button>
              )}
              <button
                type="button"
                data-dropzone
                ref={ref as Ref<HTMLButtonElement>}
                onClick={openPicker}
                disabled={disabled}
                className={cn(smallButton, 'text-slate-700 hover:bg-slate-100')}
              >
                <HiArrowUpTray aria-hidden="true" className="size-4" />
                Replace
              </button>
              <button type="button" onClick={() => remove(0)} disabled={disabled} className={cn(smallButton, 'text-red-700 hover:bg-red-50')}>
                <HiTrash aria-hidden="true" className="size-4" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        canAddMore && (
          <div
            ref={ref}
            data-dropzone
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-labelledby={label != null ? labelId : undefined}
            aria-describedby={[hintId, (showError || helperText != null) && messageId].filter(Boolean).join(' ')}
            aria-disabled={disabled || undefined}
            aria-invalid={showError || undefined}
            aria-busy={busy || undefined}
            onClick={openPicker}
            onKeyDown={handleKeyDown}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onPaste={handlePaste}
            className={cn(
              'flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center transition-colors',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
              disabled
                ? 'cursor-not-allowed border-slate-300 bg-slate-50 opacity-60'
                : dragging
                  ? 'cursor-copy border-blue-600 bg-blue-50'
                  : showError
                    ? 'cursor-pointer border-red-600 hover:bg-slate-50'
                    : 'cursor-pointer border-slate-300 hover:border-slate-400 hover:bg-slate-50',
            )}
          >
            <span
              aria-hidden="true"
              className={cn('flex size-10 items-center justify-center rounded-full', dragging ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600')}
            >
              <HiArrowUpTray className="size-5" />
            </span>
            <p className="text-sm text-slate-700">
              {busy ? (
                'Checking files…'
              ) : dragging ? (
                <span className="font-medium text-blue-700">Drop to upload</span>
              ) : (
                (dropzoneText ?? (
                  <>
                    <span className="font-medium text-blue-700">Click to upload</span> or drag and drop
                  </>
                ))
              )}
            </p>
            <p id={hintId} className="text-xs text-slate-500">
              {hint || 'Any file'}
              {!disabled && ' · you can also paste'}
            </p>
          </div>
        )
      )}

      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={acceptList?.join(',')}
        multiple={!single}
        disabled={disabled}
        onChange={handleInput}
        tabIndex={-1}
        aria-hidden="true"
        className="hidden"
      />

      {/* Many files (or one non-image): a list */}
      {!singleImage && files.length > 0 && (
        <ul className="flex flex-col gap-2">
          {files.map((file, index) => (
            <li key={`${file.name}-${file.lastModified}-${index}`} className="flex items-center gap-3 rounded-lg border border-slate-200 p-2">
              {isImage(file) ? (
                <img src={previewUrl(file)} alt="" className={cn('size-10 shrink-0 object-cover', round ? 'rounded-full' : 'rounded')} />
              ) : (
                <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded bg-slate-100 text-slate-500">
                  <HiDocument className="size-5" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">{file.name}</p>
                <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
              </div>
              {crop && isImage(file) && (
                <button type="button" onClick={() => recrop(index)} disabled={disabled} aria-label={`Edit ${file.name}`} className={cn(smallButton, 'text-slate-600 hover:bg-slate-100')}>
                  <HiPencilSquare aria-hidden="true" className="size-4" />
                </button>
              )}
              <button type="button" onClick={() => void downloadFile(file, file.name)} aria-label={`Download ${file.name}`} className={cn(smallButton, 'text-slate-600 hover:bg-slate-100')}>
                <HiArrowDownTray aria-hidden="true" className="size-4" />
              </button>
              <button type="button" onClick={() => remove(index)} disabled={disabled} aria-label={`Remove ${file.name}`} className={cn(smallButton, 'text-slate-600 hover:bg-red-50 hover:text-red-700')}>
                <HiXMark aria-hidden="true" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {(showError || helperText != null) && (
        <div id={messageId} className={cn('text-[13px] leading-5', showError ? 'text-red-600' : 'text-slate-500')}>
          {rejections.length > 0 ? (
            rejections.length === 1 ? (
              <p>{rejections[0]}</p>
            ) : (
              <ul className="list-disc pl-4">
                {rejections.map((problem) => (
                  <li key={problem}>{problem}</li>
                ))}
              </ul>
            )
          ) : (
            <p>{formError ?? helperText}</p>
          )}
        </div>
      )}

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>

      {cropQueue[0] && (
        <ImageCropper
          key={`${cropQueue[0].name}-${cropQueue[0].lastModified}`}
          file={cropQueue[0]}
          aspect={crop?.aspect ?? 1}
          shape={crop?.shape ?? 'rect'}
          outputSize={crop?.outputSize}
          onCancel={cancelCrop}
          onConfirm={finishCrop}
        />
      )}
    </div>
  )
}
