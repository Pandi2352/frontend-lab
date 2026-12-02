/*
  Crop an image in a popup and get a new File back.
  Usage:
    {file && (
      <ImageCropper file={file} aspect={1} shape="round" onCancel={() => setFile(null)} onConfirm={(cropped) => save(cropped)} />
    )}
*/
import { useEffect, useId, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { HiArrowPath, HiArrowUturnLeft, HiMagnifyingGlassMinus, HiMagnifyingGlassPlus } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type ImageCropperProps = {
  /** Image to crop. */
  file: File
  /** Width / height of the crop, e.g. 1 (square), 16 / 9. Default 1. */
  aspect?: number
  /** Round frame (avatars) or rectangle. The output is always a rectangle. */
  shape?: 'rect' | 'round'
  /** Width of the output image in px. Default 512. */
  outputSize?: number
  /** Output type. Default "image/jpeg". */
  outputType?: 'image/jpeg' | 'image/png' | 'image/webp'
  title?: string
  onCancel: () => void
  onConfirm: (file: File) => void
}

const MIN_ZOOM = 1
const MAX_ZOOM = 4
const FRAME_MARGIN = 24

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const toolButton =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40'

export function ImageCropper({
  file,
  aspect = 1,
  shape = 'rect',
  outputSize = 512,
  outputType = 'image/jpeg',
  title = 'Crop image',
  onCancel,
  onConfirm,
}: ImageCropperProps) {
  const titleId = useId()
  const helpId = useId()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const areaRef = useRef<HTMLDivElement>(null)
  const imageRef = useRef<HTMLImageElement>(null)
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)

  // Data URL (not an object URL) so there is nothing to clean up, even in StrictMode.
  const [src, setSrc] = useState<string | null>(null)
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null)
  const [area, setArea] = useState({ w: 0, h: 0 })
  const [zoom, setZoom] = useState(1)
  const [offset, setOffset] = useState({ x: 0, y: 0 })
  const [saving, setSaving] = useState(false)

  // Open as a modal: focus is trapped, Escape closes, the page behind is inert.
  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])

  useEffect(() => {
    const reader = new FileReader()
    reader.onload = () => setSrc(reader.result as string)
    reader.readAsDataURL(file)
    return () => reader.abort()
  }, [file])

  // Measure the crop area (it can change with the window).
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const observer = new ResizeObserver(([entry]) => setArea({ w: entry.contentRect.width, h: entry.contentRect.height }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  // Frame: as big as fits in the area with a margin, at the wanted aspect.
  const frameW = Math.max(0, Math.min(area.w - FRAME_MARGIN * 2, (area.h - FRAME_MARGIN * 2) * aspect))
  const frameH = frameW / aspect

  // Image scale: at zoom 1 the image just covers the frame.
  const baseScale = natural ? Math.max(frameW / natural.w, frameH / natural.h) : 1
  const scale = baseScale * zoom
  const displayW = natural ? natural.w * scale : 0
  const displayH = natural ? natural.h * scale : 0

  // The image must always cover the frame, so the offset is limited.
  const limitX = Math.max(0, (displayW - frameW) / 2)
  const limitY = Math.max(0, (displayH - frameH) / 2)
  const x = clamp(offset.x, -limitX, limitX)
  const y = clamp(offset.y, -limitY, limitY)

  const changeZoom = (next: number) => setZoom(clamp(next, MIN_ZOOM, MAX_ZOOM))

  // Mouse wheel zoom (a native listener, so the page does not scroll).
  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      setZoom((z) => clamp(z - event.deltaY * 0.0015, MIN_ZOOM, MAX_ZOOM))
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { x: event.clientX, y: event.clientY, ox: x, oy: y }
  }
  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current
    if (!start) return
    setOffset({ x: start.ox + event.clientX - start.x, y: start.oy + event.clientY - start.y })
  }
  const handlePointerUp = () => {
    drag.current = null
    setOffset({ x, y }) // keep the limited value
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.shiftKey ? 40 : 10
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    }
    if (moves[event.key]) {
      event.preventDefault()
      const [dx, dy] = moves[event.key]
      setOffset({ x: clamp(x + dx, -limitX, limitX), y: clamp(y + dy, -limitY, limitY) })
    } else if (event.key === '+' || event.key === '=') {
      event.preventDefault()
      changeZoom(zoom + 0.1)
    } else if (event.key === '-') {
      event.preventDefault()
      changeZoom(zoom - 0.1)
    }
  }

  const reset = () => {
    setZoom(1)
    setOffset({ x: 0, y: 0 })
  }

  /** Rotates the picture 90° clockwise by redrawing it. */
  const rotate = () => {
    const img = imageRef.current
    if (!img) return
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalHeight
    canvas.height = img.naturalWidth
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.translate(canvas.width / 2, canvas.height / 2)
    ctx.rotate(Math.PI / 2)
    ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2)
    setNatural(null)
    setSrc(canvas.toDataURL('image/png'))
    reset()
  }

  /** Draws the part inside the frame onto a canvas and returns it as a File. */
  const confirm = () => {
    const img = imageRef.current
    if (!img || !natural) return
    setSaving(true)

    // Frame position inside the original image, in original pixels.
    const sx = (displayW / 2 - x - frameW / 2) / scale
    const sy = (displayH / 2 - y - frameH / 2) / scale
    const sw = frameW / scale
    const sh = frameH / scale

    const canvas = document.createElement('canvas')
    canvas.width = outputSize
    canvas.height = Math.round(outputSize / aspect)
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.imageSmoothingQuality = 'high'
    if (outputType === 'image/jpeg') {
      // JPEG has no transparency: use white instead of black.
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)

    canvas.toBlob(
      (blob) => {
        setSaving(false)
        if (!blob) return
        const extension = outputType.split('/')[1].replace('jpeg', 'jpg')
        const baseName = file.name.replace(/\.[^.]+$/, '')
        onConfirm(new File([blob], `${baseName}-cropped.${extension}`, { type: outputType, lastModified: Date.now() }))
      },
      outputType,
      0.92,
    )
  }

  const ready = Boolean(src && natural && frameW > 0)

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault() // Escape: let the parent decide (it unmounts us)
        onCancel()
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-slate-300 bg-white p-0 text-slate-900 backdrop:bg-slate-900/50"
    >
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h2 id={titleId} className="text-base font-semibold">
          {title}
        </h2>
        <span className="text-xs text-slate-500 tabular-nums">{Math.round(zoom * 100)}%</span>
      </div>

      {/* Crop area */}
      <div
        ref={areaRef}
        role="group"
        tabIndex={0}
        aria-label="Crop area"
        aria-describedby={helpId}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onKeyDown={handleKeyDown}
        className="relative h-72 cursor-grab touch-none overflow-hidden bg-slate-900 outline-none select-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-500 active:cursor-grabbing"
      >
        {src && (
          <img
            ref={imageRef}
            src={src}
            alt=""
            draggable={false}
            onLoad={(event) => setNatural({ w: event.currentTarget.naturalWidth, h: event.currentTarget.naturalHeight })}
            className={cn('pointer-events-none absolute max-w-none', !ready && 'invisible')}
            style={{ width: displayW, height: displayH, left: area.w / 2 - displayW / 2 + x, top: area.h / 2 - displayH / 2 + y }}
          />
        )}

        {ready ? (
          // Frame. The huge outline-like shadow darkens everything outside it (a mask, not a decoration).
          <div
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute border-2 border-white shadow-[0_0_0_9999px_rgb(15_23_42/0.6)]',
              shape === 'round' ? 'rounded-full' : 'rounded-sm',
            )}
            style={{ width: frameW, height: frameH, left: (area.w - frameW) / 2, top: (area.h - frameH) / 2 }}
          >
            {shape === 'rect' && (
              // Rule-of-thirds guides
              <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="border-[0.5px] border-white/25" />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner className="size-6 text-white" label="Loading image" />
          </div>
        )}
      </div>

      <p id={helpId} className="px-4 pt-2 text-center text-xs text-slate-500">
        Drag to move · scroll or use the slider to zoom · arrow keys and + / − work too
      </p>

      {/* Tools */}
      <div className="flex items-center gap-2 px-4 py-3">
        <button type="button" onClick={() => changeZoom(zoom - 0.25)} disabled={!ready || zoom <= MIN_ZOOM} aria-label="Zoom out" className={toolButton}>
          <HiMagnifyingGlassMinus aria-hidden="true" className="size-5" />
        </button>
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step={0.01}
          value={zoom}
          disabled={!ready}
          onChange={(event) => changeZoom(Number(event.target.value))}
          aria-label="Zoom"
          aria-valuetext={`${Math.round(zoom * 100)}%`}
          className="h-1.5 min-w-0 flex-1 cursor-pointer accent-blue-600"
        />
        <button type="button" onClick={() => changeZoom(zoom + 0.25)} disabled={!ready || zoom >= MAX_ZOOM} aria-label="Zoom in" className={toolButton}>
          <HiMagnifyingGlassPlus aria-hidden="true" className="size-5" />
        </button>
        <span aria-hidden="true" className="mx-1 h-6 w-px bg-slate-200" />
        <button type="button" onClick={rotate} disabled={!ready} aria-label="Rotate 90 degrees" className={toolButton}>
          <HiArrowPath aria-hidden="true" className="size-5" />
        </button>
        <button type="button" onClick={reset} disabled={!ready} aria-label="Reset zoom and position" className={toolButton}>
          <HiArrowUturnLeft aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3">
        <button
          type="button"
          onClick={onCancel}
          className="h-9 cursor-pointer rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={!ready || saving}
          className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving && <Spinner className="size-4" />}
          Apply
        </button>
      </div>
    </dialog>
  )
}
