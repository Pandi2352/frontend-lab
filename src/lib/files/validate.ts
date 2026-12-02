/*
  File checks done in the browser before uploading. The server must check again
  (never trust the browser), but this gives instant, clear messages.
*/
import { extensionOf, formatBytes } from './format'

export type FileRules = {
  /** Allowed types: extensions (".pdf") and / or MIME types ("image/*", "application/pdf"). */
  accept?: string[]
  /** Bytes. */
  maxSize?: number
  minSize?: number
  /** Most files in total (including ones already added). */
  maxFiles?: number
  /** Check the real type from the file's first bytes (a renamed .exe as .pdf is caught). Default true. */
  checkContent?: boolean
}

export type RejectedFile = { file: File; reasons: string[] }
export type FileCheckResult = { accepted: File[]; rejected: RejectedFile[] }

/** "PDF, DOC or DOCX" from the accept list. */
export function describeAccept(accept?: string[]) {
  if (!accept?.length) return 'any file'
  const names = [...new Set(accept.map((a) => (a === 'image/*' ? 'images' : a.startsWith('.') ? a.slice(1).toUpperCase() : (a.split('/')[1] ?? a).toUpperCase())))]
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} or ${names.at(-1)}` : names[0]
}

export function matchesAccept(file: File, accept?: string[]) {
  if (!accept?.length) return true
  const ext = `.${extensionOf(file.name)}`
  return accept.some((rule) => {
    const r = rule.trim().toLowerCase()
    if (r.startsWith('.')) return ext === r
    if (r.endsWith('/*')) return file.type.startsWith(r.slice(0, -1))
    return file.type === r
  })
}

/** Real type from the first bytes ("magic numbers"). null = unknown. */
export async function sniffType(file: File): Promise<string | null> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  if (hex.startsWith('25504446')) return 'pdf' // %PDF
  if (hex.startsWith('89504e47')) return 'png'
  if (hex.startsWith('ffd8ff')) return 'jpeg'
  if (hex.startsWith('47494638')) return 'gif'
  if (hex.startsWith('52494646') && hex.slice(16, 24) === '57454250') return 'webp' // RIFF....WEBP
  if (hex.startsWith('504b0304')) return 'zip' // docx, xlsx, zip
  if (hex.startsWith('d0cf11e0')) return 'ole' // old .doc, .xls
  if (hex.startsWith('4d5a')) return 'exe' // Windows program
  return null
}

/** Which first-byte types fit an extension. */
const contentFor: Record<string, string[]> = {
  pdf: ['pdf'],
  png: ['png'],
  jpg: ['jpeg'],
  jpeg: ['jpeg'],
  gif: ['gif'],
  webp: ['webp'],
  docx: ['zip'],
  xlsx: ['zip'],
  zip: ['zip'],
  doc: ['ole'],
  xls: ['ole'],
}

/** Checks new files against the rules and the files already added. Invalid files are reported one by one. */
export async function checkFiles(files: File[], rules: FileRules, existing: File[] = []): Promise<FileCheckResult> {
  const accepted: File[] = []
  const rejected: RejectedFile[] = []
  const same = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified

  for (const file of files) {
    const reasons: string[] = []
    if (file.size === 0) reasons.push('The file is empty')
    if (!matchesAccept(file, rules.accept)) reasons.push(`Only ${describeAccept(rules.accept)} files are allowed`)
    if (rules.maxSize != null && file.size > rules.maxSize) reasons.push(`Bigger than ${formatBytes(rules.maxSize)}`)
    if (rules.minSize != null && file.size > 0 && file.size < rules.minSize) reasons.push(`Smaller than ${formatBytes(rules.minSize)}`)
    if ([...existing, ...accepted].some((other) => same(other, file))) reasons.push('Already added')

    if (!reasons.length && rules.checkContent !== false) {
      const real = await sniffType(file)
      const ext = extensionOf(file.name)
      if (real === 'exe') reasons.push('Programs are not allowed')
      else if (contentFor[ext] && real && !contentFor[ext].includes(real)) reasons.push(`The content is not a real .${ext} file`)
    }

    if (!reasons.length && rules.maxFiles != null && existing.length + accepted.length >= rules.maxFiles) {
      reasons.push(`Only ${rules.maxFiles} ${rules.maxFiles === 1 ? 'file' : 'files'} allowed`)
    }
    if (reasons.length) rejected.push({ file, reasons })
    else accepted.push(file)
  }
  return { accepted, rejected }
}
