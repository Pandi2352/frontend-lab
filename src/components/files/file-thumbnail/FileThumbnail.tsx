/*
  Small square preview: the image itself, or a colored type icon for other files.
  Usage:
    <FileThumbnail file={file} />
    <FileThumbnail src={storedUrl} name="photo.jpg" size="lg" shape="round" />
    <FileThumbnail file={file} showBadge onClick={openPreview} />   // becomes a button
  - Grey placeholder until the image loads; falls back to the icon if it can't load.
*/
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { extensionOf, kindOf, objectUrlFor } from '@/lib/files'
import { FileIcon } from '@/components/files/file-icon'

export type FileThumbnailProps = {
  file?: File | null
  /** Image URL when there is no File (already stored). */
  src?: string
  name?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  shape?: 'square' | 'round'
  /** Small type label in the corner (PDF, PNG). */
  showBadge?: boolean
  alt?: string
  /** Makes it a button, e.g. to open a preview. */
  onClick?: () => void
  className?: string
}

const sizes = { sm: 'size-8', md: 'size-10', lg: 'size-16', xl: 'size-24' }
const iconSizes = { sm: 'sm', md: 'md', lg: 'lg', xl: 'lg' } as const

export function FileThumbnail({ file, src, name, size = 'md', shape = 'square', showBadge = false, alt, onClick, className }: FileThumbnailProps) {
  const fileName = file?.name ?? name ?? ''
  const isImage = kindOf(file ?? { name: fileName }) === 'image'
  const url = isImage ? (file ? objectUrlFor(file) : src) : undefined
  const [state, setState] = useState<{ url?: string; status: 'loading' | 'loaded' | 'error' }>({ status: 'loading' })
  const status = state.url === url ? state.status : 'loading'

  const box = cn('relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-slate-200 bg-slate-50', sizes[size], shape === 'round' ? 'rounded-full' : 'rounded-md')

  const inner = (
    <>
      {url && status !== 'error' ? (
        <>
          {status === 'loading' && <span aria-hidden="true" className="absolute inset-0 bg-slate-200 motion-safe:animate-pulse" />}
          <img
            src={url}
            alt={alt ?? (onClick ? '' : `Preview of ${fileName}`)}
            onLoad={() => setState({ url, status: 'loaded' })}
            onError={() => setState({ url, status: 'error' })}
            className={cn('size-full object-cover', status === 'loading' && 'opacity-0')}
          />
        </>
      ) : (
        <FileIcon name={fileName} kind={url ? 'image' : undefined} size={iconSizes[size]} />
      )}
      {showBadge && size !== 'sm' && (
        <span aria-hidden="true" className="absolute right-0.5 bottom-0.5 rounded bg-slate-900/75 px-1 text-[9px] leading-3.5 font-semibold text-white uppercase">
          {extensionOf(fileName).slice(0, 4) || 'file'}
        </span>
      )}
    </>
  )

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={alt ?? `Preview ${fileName}`} className={cn(box, 'cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600', className)}>
        {inner}
      </button>
    )
  }
  return <span className={cn(box, className)}>{inner}</span>
}
