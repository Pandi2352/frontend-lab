/** Details read from a file in the browser (no upload needed). */
import { kindOf } from './format'

export type FileMetadata = {
  name: string
  size: number
  type: string
  lastModified: number
  width?: number
  height?: number
  /** PDF page count (approximate, read from the file). */
  pages?: number
  /** SHA-256 in hex (only on https / localhost). */
  sha256?: string
}

async function imageSize(file: File) {
  const bitmap = await createImageBitmap(file)
  const size = { width: bitmap.width, height: bitmap.height }
  bitmap.close()
  return size
}

async function pdfPages(file: File) {
  // Count "/Type /Page" objects (not "/Pages"). Good enough for display.
  const text = await file.slice(0, 5 * 1024 * 1024).text()
  const matches = text.match(/\/Type\s*\/Page(?!s)/g)
  return matches?.length
}

export async function sha256(file: File) {
  if (!crypto.subtle) return undefined
  const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer())
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function extractMetadata(file: File): Promise<FileMetadata> {
  const meta: FileMetadata = { name: file.name, size: file.size, type: file.type || 'unknown', lastModified: file.lastModified }
  const kind = kindOf(file)
  try {
    if (kind === 'image') Object.assign(meta, await imageSize(file))
    if (kind === 'pdf') meta.pages = await pdfPages(file)
    if (file.size <= 20 * 1024 * 1024) meta.sha256 = await sha256(file)
  } catch {
    // Unreadable details are simply left out.
  }
  return meta
}
