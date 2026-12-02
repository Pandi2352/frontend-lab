/*
  Upload queue: concurrency limit, progress, speed, timeout, cancel, retry, pause / resume (chunked).
  The list of items is the value (it can live in a form): pass items + onChange.
*/
import { useCallback, useEffect, useRef } from 'react'
import { UploadError, mockTransport, type UploadTransport } from './upload'

export type UploadStatus = 'queued' | 'uploading' | 'paused' | 'scanning' | 'success' | 'error' | 'canceled'

export type UploadItem = {
  id: string
  file: File
  /** Display name (can be renamed). */
  name: string
  status: UploadStatus
  /** 0–100 */
  progress: number
  /** Bytes per second while uploading. */
  speed?: number
  error?: string
  /** Stored file URL after success. */
  url?: string
  expiresAt?: number
  /** Bytes already stored (for resume). */
  uploadedBytes?: number
  /** Original size when compressed before upload. */
  originalSize?: number
}

export type UploadQueueOptions = {
  items: UploadItem[]
  onChange: (items: UploadItem[]) => void
  transport?: UploadTransport
  /** Uploads at the same time. Default 2. */
  concurrency?: number
  /** Give up after this many ms without finishing. Default 20 s. */
  timeoutMs?: number
  /** Start uploading as soon as files are added. Default true. */
  autoStart?: boolean
  onComplete?: (item: UploadItem) => void
}

let counter = 0
export const newUploadItem = (file: File, originalSize?: number): UploadItem => ({
  id: `${Date.now()}-${counter++}`,
  file,
  name: file.name,
  status: 'queued',
  progress: 0,
  originalSize,
})

export function useUploadQueue({ items, onChange, transport = mockTransport, concurrency = 2, timeoutMs = 20_000, autoStart = true, onComplete }: UploadQueueOptions) {
  // Latest items / callbacks in refs: progress events arrive from many uploads at once.
  const itemsRef = useRef(items)
  const onChangeRef = useRef(onChange)
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    itemsRef.current = items
    onChangeRef.current = onChange
    onCompleteRef.current = onComplete
  })
  const controllers = useRef(new Map<string, { abort: AbortController; reason?: 'pause' | 'cancel' | 'unmount' }>())

  const update = useCallback((id: string, patch: Partial<UploadItem>) => {
    const next = itemsRef.current.map((item) => (item.id === id ? { ...item, ...patch } : item))
    itemsRef.current = next
    onChangeRef.current(next)
  }, [])

  const run = useCallback(
    async (id: string) => {
      const item = itemsRef.current.find((i) => i.id === id)
      if (!item) return
      const abort = new AbortController()
      controllers.current.set(id, { abort })
      const started = performance.now()
      let lastLoaded = item.uploadedBytes ?? 0
      let lastTime = started
      const timeout = setTimeout(() => abort.abort(), timeoutMs)
      update(id, { status: 'uploading', error: undefined })
      try {
        const result = await transport(item.file, {
          signal: abort.signal,
          offset: item.uploadedBytes ?? 0,
          onProgress: ({ loaded, total }) => {
            const now = performance.now()
            const speed = ((loaded - lastLoaded) / (now - lastTime)) * 1000
            lastLoaded = loaded
            lastTime = now
            update(id, { progress: Math.round((loaded / total) * 100), speed: Number.isFinite(speed) ? speed : undefined })
          },
          onChunkDone: (offset) => update(id, { uploadedBytes: offset }),
          onScanning: () => update(id, { status: 'scanning', progress: 100 }),
        })
        update(id, { status: 'success', progress: 100, url: result.url, expiresAt: result.expiresAt, speed: undefined })
        const done = itemsRef.current.find((i) => i.id === id)
        if (done) onCompleteRef.current?.(done)
      } catch (error) {
        const entry = controllers.current.get(id)
        if (entry?.reason === 'unmount') return // already saved as paused
        if (entry?.reason === 'pause') update(id, { status: 'paused', speed: undefined })
        else if (entry?.reason === 'cancel') update(id, { status: 'canceled', speed: undefined, progress: 0, uploadedBytes: 0 })
        else if (abort.signal.aborted) update(id, { status: 'error', error: 'Upload timed out. Check your connection and retry.', speed: undefined })
        else update(id, { status: 'error', error: error instanceof UploadError || error instanceof Error ? error.message : 'Upload failed', speed: undefined, uploadedBytes: 0 })
      } finally {
        clearTimeout(timeout)
        controllers.current.delete(id)
      }
    },
    [timeoutMs, transport, update],
  )

  // Start queued uploads while there is a free slot.
  useEffect(() => {
    if (!autoStart) return
    const active = items.filter((i) => i.status === 'uploading' || i.status === 'scanning').length
    const waiting = items.filter((i) => i.status === 'queued' && !controllers.current.has(i.id))
    waiting.slice(0, Math.max(0, concurrency - active)).forEach((item) => void run(item.id))
  }, [items, autoStart, concurrency, run])

  // Leaving the page / step: running uploads stop and are saved as paused, so they can resume later.
  useEffect(() => {
    const map = controllers.current
    return () => {
      if (!map.size) return
      const running = new Set(map.keys())
      onChangeRef.current(itemsRef.current.map((item) => (running.has(item.id) || item.status === 'queued' ? { ...item, status: 'paused', speed: undefined } : item)))
      map.forEach((entry) => {
        entry.reason = 'unmount'
        entry.abort.abort()
      })
    }
  }, [])

  const stop = (id: string, reason: 'pause' | 'cancel') => {
    const entry = controllers.current.get(id)
    if (entry) {
      entry.reason = reason
      entry.abort.abort()
    } else if (reason === 'cancel') update(id, { status: 'canceled', progress: 0 })
  }

  return {
    start: (id: string) => update(id, { status: 'queued' }),
    cancel: (id: string) => stop(id, 'cancel'),
    pause: (id: string) => stop(id, 'pause'),
    /** Continues from the last stored chunk. */
    resume: (id: string) => update(id, { status: 'queued' }),
    /** Starts again from the beginning. */
    retry: (id: string) => update(id, { status: 'queued', progress: 0, uploadedBytes: 0, error: undefined }),
    remove: (id: string) => {
      stop(id, 'cancel')
      const next = itemsRef.current.filter((i) => i.id !== id)
      itemsRef.current = next
      onChangeRef.current(next)
    },
  }
}

/** Form rule: all uploads finished well. */
export function uploadsReady(items: UploadItem[] | null | undefined) {
  if (!items?.length) return true
  if (items.some((i) => ['queued', 'uploading', 'scanning'].includes(i.status))) return 'Wait for the upload to finish'
  if (items.some((i) => i.status === 'paused')) return 'Resume or remove the paused upload'
  if (items.some((i) => i.status === 'error' || i.status === 'canceled')) return 'Retry or remove the failed upload'
  return true
}
