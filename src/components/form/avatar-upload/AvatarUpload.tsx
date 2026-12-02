/*
  Round profile photo with change / crop / remove. Shows initials when there is no photo.
  Usage:
    <AvatarUpload displayName="Arjun Kumar" value={photo} onChange={setPhoto} />
    <AvatarUpload displayName={user.name} imageUrl={user.avatarUrl} onChange={upload} size="xl" />   // photo from the server
*/
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode, type Ref } from 'react'
import { HiCamera, HiPencilSquare, HiTrash, HiUser } from 'react-icons/hi2'
import { ImageCropper } from '@/components/form/image-cropper'
import { cn } from '@/lib/cn'

type AvatarSize = 'md' | 'lg' | 'xl'

export type AvatarUploadProps = {
  /** Person's name: used for the initials and the alt text. */
  displayName?: string
  /** Title next to the avatar. */
  label?: ReactNode
  helperText?: ReactNode
  /** Error message below. */
  error?: ReactNode
  /** The picked (and cropped) photo. */
  value?: File | null
  defaultValue?: File | null
  /** Existing photo from the server, shown while no new file is picked. */
  imageUrl?: string | null
  onChange?: (file: File | null) => void
  /** Called when focus leaves the component. */
  onBlur?: () => void
  /** Allowed types. Default JPG, PNG, WEBP. */
  accept?: string
  /** Biggest file in bytes. Default 5 MB. */
  maxSize?: number
  size?: AvatarSize
  disabled?: boolean
  /** Ref to the avatar button (React Hook Form focuses it on error). */
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const sizeStyles: Record<AvatarSize, { box: string; text: string; icon: string }> = {
  md: { box: 'size-16', text: 'text-lg', icon: 'size-8' },
  lg: { box: 'size-24', text: 'text-2xl', icon: 'size-10' },
  xl: { box: 'size-32', text: 'text-3xl', icon: 'size-14' },
}

const smallButton =
  'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50'

// One preview URL per File. The old one is released when the photo changes.
const previewUrls = new WeakMap<File, string>()
function previewUrl(file: File) {
  let url = previewUrls.get(file)
  if (!url) {
    url = URL.createObjectURL(file)
    previewUrls.set(file, url)
  }
  return url
}
function releasePreview(file: File | null | undefined) {
  if (!file) return
  const url = previewUrls.get(file)
  if (url) URL.revokeObjectURL(url)
  previewUrls.delete(file)
}

const initialsOf = (name?: string) =>
  (name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')

const acceptsFile = (file: File, accept: string) =>
  accept.split(',').some((token) => {
    const t = token.trim().toLowerCase()
    return t.startsWith('.') ? file.name.toLowerCase().endsWith(t) : t.endsWith('/*') ? file.type.startsWith(t.slice(0, -1)) : file.type === t
  })

export function AvatarUpload({
  displayName,
  label = 'Profile photo',
  helperText = 'JPG, PNG or WEBP, up to 5 MB',
  error,
  value,
  defaultValue = null,
  imageUrl,
  onChange,
  onBlur,
  accept = '.jpg,.jpeg,.png,.webp',
  maxSize = 5 * 1024 * 1024,
  size = 'lg',
  disabled = false,
  ref,
  className,
}: AvatarUploadProps) {
  const labelId = useId()
  const messageId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)

  const [innerValue, setInnerValue] = useState<File | null>(defaultValue)
  const photo = value !== undefined ? value : innerValue
  const [toCrop, setToCrop] = useState<File | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const src = photo ? previewUrl(photo) : (imageUrl ?? null)
  const initials = initialsOf(displayName)
  const sizes = sizeStyles[size]

  const commit = (file: File | null) => {
    if (photo && photo !== file) releasePreview(photo)
    if (value === undefined) setInnerValue(file)
    onChange?.(file)
  }

  const pick = (file: File | undefined) => {
    if (!file || disabled) return
    if (!acceptsFile(file, accept)) return setProblem('Choose a JPG, PNG or WEBP image')
    if (file.size > maxSize) return setProblem(`Choose an image up to ${Math.round(maxSize / (1024 * 1024))} MB`)
    setProblem(null)
    setToCrop(file) // always crop to a circle first
  }

  const openPicker = () => !disabled && inputRef.current?.click()

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    pick(event.target.files?.[0])
    event.target.value = ''
  }

  const handleDrop = (event: DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setDragging(false)
    pick(event.dataTransfer.files[0])
  }

  const remove = () => {
    commit(null)
    setProblem(null)
    setAnnouncement('Photo removed')
  }

  const message = problem ?? (error && error !== true ? error : null) ?? helperText
  const isError = Boolean(problem || error)

  return (
    <div
      ref={rootRef}
      onBlur={(event) => {
        if (!rootRef.current?.contains(event.relatedTarget as Node | null) && !toCrop) onBlur?.()
      }}
      className={cn('flex items-center gap-4', className)}
    >
      {/* The avatar itself: click or drop a photo on it */}
      <button
        ref={ref}
        type="button"
        onClick={openPicker}
        onDragOver={(event) => {
          event.preventDefault()
          if (!disabled) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        disabled={disabled}
        aria-labelledby={labelId}
        aria-describedby={messageId}
        aria-invalid={isError || undefined}
        className={cn(
          'group relative shrink-0 cursor-pointer overflow-hidden rounded-full border-2 bg-slate-100 transition-colors',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60',
          sizes.box,
          dragging ? 'border-blue-600' : isError ? 'border-red-600' : 'border-slate-200',
        )}
      >
        {src ? (
          <img src={src} alt={displayName ? `Photo of ${displayName}` : 'Profile photo'} className="size-full object-cover" />
        ) : initials ? (
          <span aria-hidden="true" className={cn('flex size-full items-center justify-center bg-blue-100 font-semibold text-blue-700', sizes.text)}>
            {initials}
          </span>
        ) : (
          <HiUser aria-hidden="true" className={cn('m-auto text-slate-400', sizes.icon)} />
        )}

        {/* Camera overlay on hover / keyboard focus / drag */}
        {!disabled && (
          <span
            aria-hidden="true"
            className={cn(
              'absolute inset-0 flex items-center justify-center bg-slate-900/50 text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100',
              dragging && 'opacity-100',
            )}
          >
            <HiCamera className="size-6" />
          </span>
        )}
      </button>

      <div className="min-w-0">
        <p id={labelId} className="text-sm font-medium text-slate-800">
          {label}
          <span className="sr-only">{photo || imageUrl ? ', change photo' : ', upload photo'}</span>
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          <button type="button" onClick={openPicker} disabled={disabled} className={cn(smallButton, 'border border-slate-300 text-slate-800 hover:bg-slate-50')}>
            <HiCamera aria-hidden="true" className="size-4" />
            {src ? 'Change' : 'Upload photo'}
          </button>
          {photo && (
            <button type="button" onClick={() => setToCrop(photo)} disabled={disabled} className={cn(smallButton, 'text-slate-700 hover:bg-slate-100')}>
              <HiPencilSquare aria-hidden="true" className="size-4" />
              Edit
            </button>
          )}
          {photo && (
            <button type="button" onClick={remove} disabled={disabled} className={cn(smallButton, 'text-red-700 hover:bg-red-50')}>
              <HiTrash aria-hidden="true" className="size-4" />
              Remove
            </button>
          )}
        </div>
        <p id={messageId} className={cn('mt-1.5 text-[13px] leading-5', isError ? 'text-red-600' : 'text-slate-500')}>
          {message}
        </p>
      </div>

      <input ref={inputRef} type="file" accept={accept} onChange={handleInput} tabIndex={-1} aria-hidden="true" className="hidden" />

      <span aria-live="polite" className="sr-only">
        {announcement}
      </span>

      {toCrop && (
        <ImageCropper
          key={`${toCrop.name}-${toCrop.lastModified}`}
          file={toCrop}
          aspect={1}
          shape="round"
          title="Crop your photo"
          onCancel={() => setToCrop(null)}
          onConfirm={(cropped) => {
            commit(cropped)
            setToCrop(null)
            setAnnouncement('Photo updated')
          }}
        />
      )}
    </div>
  )
}
