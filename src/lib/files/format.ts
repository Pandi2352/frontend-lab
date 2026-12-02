/** Small helpers for showing files. */

/** "1.2 MB", "340 KB", "12 B". */
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1).replace(/\.0$/, '')} MB`
  return `${(bytes / 1024 ** 3).toFixed(2).replace(/\.?0+$/, '')} GB`
}

/** "resume.final.PDF" -> "pdf". */
export const extensionOf = (name: string) => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '')

/** Long names keep their start and the extension: "very-long-file…name.pdf". */
export function middleTruncate(name: string, max = 32) {
  if (name.length <= max) return name
  const ext = extensionOf(name)
  const keep = max - ext.length - 2
  return `${name.slice(0, keep)}…${ext ? `.${ext}` : ''}`
}

export type FileKind = 'image' | 'pdf' | 'word' | 'sheet' | 'archive' | 'text' | 'other'

export function kindOf(file: { name: string; type?: string }): FileKind {
  const ext = extensionOf(file.name)
  const type = file.type ?? ''
  if (type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic'].includes(ext)) return 'image'
  if (type === 'application/pdf' || ext === 'pdf') return 'pdf'
  if (['doc', 'docx', 'odt', 'rtf'].includes(ext)) return 'word'
  if (['xls', 'xlsx', 'csv', 'ods'].includes(ext)) return 'sheet'
  if (['zip', 'rar', '7z'].includes(ext)) return 'archive'
  if (type.startsWith('text/') || ['txt', 'md'].includes(ext)) return 'text'
  return 'other'
}

/** Seconds -> "12 s", "2 min". */
export const formatSeconds = (seconds: number) => (seconds < 60 ? `${Math.max(1, Math.round(seconds))} s` : `${Math.round(seconds / 60)} min`)
