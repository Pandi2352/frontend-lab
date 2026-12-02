/*
  Form values -> plain JSON (what you would send to an API).
  - File        -> { name, size, type, lastModified }   (the bytes are sent separately, e.g. multipart)
  - UploadItem  -> { name, size, type, status, url, expiresAt }   (already uploaded: the server only needs the URL)
  - Date        -> "2026-12-02" (day only, no time zone shift)
  - The password is never shown.
*/
import type { MultiStepFormValues } from './formTypes'

const isUploadItem = (value: object): value is { id: string; file: File; name: string; status: string; url?: string; expiresAt?: number } =>
  'file' in value && 'status' in value && (value as { file: unknown }).file instanceof File

function plain(value: unknown): unknown {
  if (value instanceof Date) {
    const pad = (n: number) => String(n).padStart(2, '0')
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}`
  }
  if (value instanceof File) return { name: value.name, size: value.size, type: value.type || null, lastModified: new Date(value.lastModified).toISOString() }
  if (Array.isArray(value)) return value.map(plain)
  if (value && typeof value === 'object') {
    if (isUploadItem(value)) {
      return {
        name: value.name,
        size: value.file.size,
        type: value.file.type || null,
        status: value.status,
        url: value.url ?? null,
        expiresAt: value.expiresAt ? new Date(value.expiresAt).toISOString() : null,
      }
    }
    return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, plain(inner)]))
  }
  return value ?? null
}

export function formToJson(values: MultiStepFormValues) {
  const data = plain(values) as Record<string, unknown>
  if (data.password) data.password = '••••••••'
  return JSON.stringify(data, null, 2)
}
