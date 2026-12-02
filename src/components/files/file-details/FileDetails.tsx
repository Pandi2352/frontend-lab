/*
  File information read in the browser: type, size, dates, image size, PDF pages, SHA-256,
  and where it is stored (with link expiry).
  Usage:
    <FileDetails file={file} />
    <FileDetails file={item.file} storedUrl={item.url} expiresAt={item.expiresAt} layout="grid" />
  - The checksum lets the server confirm the file arrived unchanged.
*/
import { useEffect, useState, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { extractMetadata, formatBytes, type FileMetadata } from '@/lib/files'
import { CopyButton } from '@/components/ui/copy-button'

export type FileDetailsProps = {
  file: File
  storedUrl?: string
  expiresAt?: number
  /** Show the SHA-256 checksum. Default true. */
  showChecksum?: boolean
  layout?: 'stack' | 'grid'
  className?: string
}

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

export function FileDetails({ file, storedUrl, expiresAt, showChecksum = true, layout = 'stack', className }: FileDetailsProps) {
  const [meta, setMeta] = useState<{ file?: File; data?: FileMetadata }>({})
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    let alive = true
    void extractMetadata(file).then((data) => alive && setMeta({ file, data }))
    return () => {
      alive = false
    }
  }, [file])

  // Keep "expires in" fresh.
  useEffect(() => {
    if (!expiresAt) return
    const timer = setInterval(() => setNow(Date.now()), 30_000)
    return () => clearInterval(timer)
  }, [expiresAt])

  const data = meta.file === file ? meta.data : undefined
  const minutesLeft = expiresAt ? Math.round((expiresAt - now) / 60_000) : undefined

  const rows: [string, ReactNode][] = [
    ['Type', file.type || 'Unknown'],
    ['Size', `${formatBytes(file.size)} (${file.size.toLocaleString()} bytes)`],
    ['Last modified', dateTime.format(file.lastModified)],
  ]
  if (data?.width) rows.push(['Dimensions', `${data.width} × ${data.height} px`])
  if (data?.pages) rows.push(['Pages', data.pages])
  if (showChecksum)
    rows.push([
      'SHA-256',
      data ? (
        data.sha256 ? (
          <span className="flex items-center gap-1">
            <code className="min-w-0 truncate font-mono text-xs" title={data.sha256}>
              {data.sha256.slice(0, 16)}…
            </code>
            <CopyButton value={data.sha256} size="sm" ariaLabel="Copy checksum" />
          </span>
        ) : (
          'Not available'
        )
      ) : (
        <span aria-hidden="true" className="inline-block h-3 w-32 rounded bg-slate-200 motion-safe:animate-pulse" />
      ),
    ])
  if (storedUrl)
    rows.push([
      'Stored',
      minutesLeft != null && minutesLeft <= 0 ? (
        <span className="text-amber-700">Link expired – download again to refresh</span>
      ) : (
        <span>
          Yes{minutesLeft != null && <span className="text-slate-500"> · link expires in {minutesLeft} min</span>}
        </span>
      ),
    ])

  return (
    <dl aria-busy={!data || undefined} className={cn('text-[13px]', layout === 'grid' ? 'grid gap-x-6 gap-y-2 sm:grid-cols-2' : 'flex flex-col gap-1.5', className)}>
      {rows.map(([label, value]) => (
        <div key={label} className="flex min-w-0 gap-2">
          <dt className="w-28 shrink-0 text-slate-500">{label}</dt>
          <dd className="min-w-0 flex-1 break-words text-slate-800">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
