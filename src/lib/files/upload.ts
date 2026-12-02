/*
  Upload transports.
  - uploadWithXhr: real upload to a URL with progress, timeout and cancel (use with your backend).
  - mockTransport: pretend server for learning: chunked, can pause / resume, fails on purpose for testing:
      file name contains "fail"  -> network error (try Retry)
      file name contains "slow"  -> takes long enough to hit the timeout
      file contains the EICAR test string -> blocked by the malware scan
*/

export type UploadResult = {
  /** Where the file is stored (a signed URL in real life). */
  url: string
  /** When the signed link stops working. */
  expiresAt?: number
  /** Server-side checks passed (type, size, malware). */
  scanned: boolean
}

export type UploadProgress = { loaded: number; total: number }

export type TransportOptions = {
  signal: AbortSignal
  onProgress: (progress: UploadProgress) => void
  /** Byte to start from (resume). */
  offset?: number
  /** Called when a chunk is stored, so a paused upload can resume from there. */
  onChunkDone?: (offset: number) => void
  /** Called when the bytes are sent and the server is checking the file. */
  onScanning?: () => void
}

export type UploadTransport = (file: File, options: TransportOptions) => Promise<UploadResult>

export type UploadErrorKind = 'network' | 'timeout' | 'canceled' | 'rejected' | 'server'

export class UploadError extends Error {
  kind: UploadErrorKind
  constructor(message: string, kind: UploadErrorKind) {
    super(message)
    this.kind = kind
  }
}

const EICAR = 'X5O!P%@AP[4\\PZX54(P^)7CC)7}$EICAR-STANDARD-ANTIVIRUS-TEST-FILE!$H+H*'

/** Waits, but stops at once when aborted. The abort listener is removed after each wait (no pile-up per chunk). */
const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new UploadError('Upload canceled', 'canceled'))
    const onAbort = () => {
      clearTimeout(timer)
      reject(new UploadError('Upload canceled', 'canceled'))
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })

/** Asks the (pretend) server for a signed upload URL that works for 15 minutes. */
export async function getSignedUrl(file: File) {
  await new Promise((r) => setTimeout(r, 150))
  const key = `${crypto.randomUUID?.() ?? Date.now()}-${encodeURIComponent(file.name)}`
  return { url: `https://storage.example.com/uploads/${key}?signature=demo`, expiresAt: Date.now() + 15 * 60_000 }
}

/** Pretend server: uploads in 256 KB chunks at ~2 MB/s, then scans the file. */
export const mockTransport: UploadTransport = async (file, { signal, onProgress, offset = 0, onChunkDone, onScanning }) => {
  const chunkSize = 256 * 1024
  const name = file.name.toLowerCase()
  const bytesPerSecond = name.includes('slow') ? 40 * 1024 : 2 * 1024 * 1024
  const signed = await getSignedUrl(file)

  for (let sent = offset; sent < file.size; sent += chunkSize) {
    const size = Math.min(chunkSize, file.size - sent)
    await sleep((size / bytesPerSecond) * 1000, signal)
    if (name.includes('fail') && sent + size > file.size / 2) throw new UploadError('Network error: the connection dropped', 'network')
    onProgress({ loaded: sent + size, total: file.size })
    onChunkDone?.(sent + size)
  }

  // Server-side checks after the upload (type, size, malware).
  onScanning?.()
  await sleep(500, signal)
  const head = await file.slice(0, 1024 * 1024).text()
  if (head.includes(EICAR)) throw new UploadError('Blocked by the malware scan', 'rejected')
  return { url: signed.url, expiresAt: signed.expiresAt, scanned: true }
}

/** Real upload with XMLHttpRequest (fetch has no upload progress). */
export function uploadWithXhr(url: string, init: { headers?: Record<string, string>; fieldName?: string } = {}): UploadTransport {
  return (file, { signal, onProgress, onScanning }) =>
    new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest()
      const body = new FormData()
      body.append(init.fieldName ?? 'file', file)
      xhr.open('POST', url)
      Object.entries(init.headers ?? {}).forEach(([key, value]) => xhr.setRequestHeader(key, value))
      xhr.upload.onprogress = (event) => event.lengthComputable && onProgress({ loaded: event.loaded, total: event.total })
      xhr.upload.onload = () => onScanning?.()
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          const data = JSON.parse(xhr.responseText || '{}')
          resolve({ url: data.url ?? url, expiresAt: data.expiresAt, scanned: Boolean(data.scanned) })
        } else reject(new UploadError(xhr.status === 413 ? 'The server says the file is too big' : `Upload failed (${xhr.status})`, xhr.status === 422 ? 'rejected' : 'server'))
      }
      xhr.onerror = () => reject(new UploadError('Network error', 'network'))
      signal.addEventListener('abort', () => {
        xhr.abort()
        reject(new UploadError('Upload canceled', 'canceled'))
      })
      xhr.send(body)
    })
}
