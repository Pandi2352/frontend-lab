/*
  Image preview with zoom, rotate and full screen.
  Usage:
    <ImagePreview file={file} />
    <ImagePreview src={url} alt="Aadhaar card front" height={320} fit="cover" />
  - Loading placeholder, error message if the image can't be shown.
  - Shows the real size (1920 × 1080).
  - Full screen uses the native <dialog> (Escape closes, focus returns).
  - Rotate is only for viewing; the file is not changed.
*/
import { useRef, useState } from 'react'
import { HiArrowsPointingOut, HiArrowPath, HiMagnifyingGlassMinus, HiMagnifyingGlassPlus, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { objectUrlFor } from '@/lib/files'

export type ImagePreviewProps = {
  file?: File | null
  src?: string
  alt?: string
  /** Box height in px. Default 280. */
  height?: number
  fit?: 'contain' | 'cover'
  /** Show the zoom / rotate / full screen buttons. Default true. */
  controls?: boolean
  className?: string
}

const zoomSteps = [1, 1.5, 2, 3]
const toolButton =
  'inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40'

export function ImagePreview({ file, src, alt, height = 280, fit = 'contain', controls = true, className }: ImagePreviewProps) {
  const url = file ? objectUrlFor(file) : src
  const name = alt ?? (file ? `Preview of ${file.name}` : 'Image preview')
  const [view, setView] = useState({ url, zoom: 0, rotate: 0 })
  const [loaded, setLoaded] = useState<{ url?: string; size?: { w: number; h: number }; error?: boolean }>({})
  const dialogRef = useRef<HTMLDialogElement>(null)

  // A new image starts with no zoom / rotation.
  const { zoom, rotate } = view.url === url ? view : { zoom: 0, rotate: 0 }
  const set = (patch: Partial<{ zoom: number; rotate: number }>) => setView({ url, zoom, rotate, ...patch })
  const status = loaded.url !== url ? 'loading' : loaded.error ? 'error' : 'loaded'

  if (!url) return null

  return (
    <figure className={cn('flex flex-col overflow-hidden rounded-lg border border-slate-200', className)}>
      <div className="relative overflow-auto bg-slate-50" style={{ height }}>
        {status === 'loading' && <span aria-hidden="true" className="absolute inset-0 bg-slate-200 motion-safe:animate-pulse" />}
        {status === 'error' ? (
          <p role="alert" className="flex h-full items-center justify-center p-4 text-sm text-slate-600">
            This image can&apos;t be shown. It may be damaged or in an unsupported format.
          </p>
        ) : (
          <img
            src={url}
            alt={name}
            onLoad={(e) => setLoaded({ url, size: { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight } })}
            onError={() => setLoaded({ url, error: true })}
            style={{ transform: `rotate(${rotate}deg) scale(${zoomSteps[zoom]})` }}
            className={cn(
              'mx-auto h-full w-full origin-center transition-transform duration-200 motion-reduce:transition-none',
              fit === 'cover' && zoom === 0 ? 'object-cover' : 'object-contain',
              status === 'loading' && 'opacity-0',
            )}
          />
        )}
      </div>

      {controls && status === 'loaded' && (
        <figcaption className="flex items-center gap-1 border-t border-slate-200 px-2 py-1">
          <span className="mr-auto px-1 text-xs text-slate-500 tabular-nums">
            {loaded.size && `${loaded.size.w} × ${loaded.size.h}`} · {Math.round(zoomSteps[zoom] * 100)}%
          </span>
          <button type="button" aria-label="Zoom out" disabled={zoom === 0} onClick={() => set({ zoom: zoom - 1 })} className={toolButton}>
            <HiMagnifyingGlassMinus aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label="Zoom in" disabled={zoom === zoomSteps.length - 1} onClick={() => set({ zoom: zoom + 1 })} className={toolButton}>
            <HiMagnifyingGlassPlus aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label="Rotate 90 degrees" onClick={() => set({ rotate: (rotate + 90) % 360 })} className={toolButton}>
            <HiArrowPath aria-hidden="true" className="size-4" />
          </button>
          <button type="button" aria-label="Full screen" onClick={() => dialogRef.current?.showModal()} className={toolButton}>
            <HiArrowsPointingOut aria-hidden="true" className="size-4" />
          </button>
        </figcaption>
      )}

      <dialog
        ref={dialogRef}
        aria-label={name}
        onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
        className="m-auto max-h-[95vh] max-w-[95vw] overflow-hidden rounded-lg border border-slate-300 bg-white p-0 backdrop:bg-slate-900/70"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-3 py-2">
          <span className="truncate text-sm font-medium text-slate-800">{file?.name ?? name}</span>
          <button type="button" aria-label="Close full screen" onClick={() => dialogRef.current?.close()} className={toolButton}>
            <HiXMark aria-hidden="true" className="size-5" />
          </button>
        </div>
        <img src={url} alt={name} style={{ transform: `rotate(${rotate}deg)` }} className="max-h-[85vh] max-w-[95vw] object-contain" />
      </dialog>
    </figure>
  )
}
