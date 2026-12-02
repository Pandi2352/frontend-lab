/*
  PDF preview using the browser's own PDF viewer.
  Usage:
    <PDFPreview file={resume} />
    <PDFPreview src={signedUrl} title="Offer letter" height={480} />
  - Page count read from the file.
  - Loading placeholder; "Open in new tab" always offered (phones often can't show PDFs inline).
  - Only blob: URLs (picked files) or URLs you trust: never show a PDF from an unknown site.
*/
import { useEffect, useState } from 'react'
import { HiArrowTopRightOnSquare } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { extractMetadata, formatBytes, objectUrlFor } from '@/lib/files'

export type PDFPreviewProps = {
  file?: File | null
  src?: string
  /** Accessible name of the frame. */
  title?: string
  /** Box height in px. Default 420. */
  height?: number
  /** Hide the browser's PDF toolbar (Chrome / Edge). */
  hideToolbar?: boolean
  className?: string
}

export function PDFPreview({ file, src, title, height = 420, hideToolbar = false, className }: PDFPreviewProps) {
  const url = file ? objectUrlFor(file) : src
  const name = title ?? file?.name ?? 'PDF document'
  const [pages, setPages] = useState<{ file?: File; count?: number }>({})
  const [loadedUrl, setLoadedUrl] = useState<string>()

  useEffect(() => {
    if (!file) return
    let alive = true
    void extractMetadata(file).then((meta) => alive && setPages({ file, count: meta.pages }))
    return () => {
      alive = false
    }
  }, [file])

  if (!url) return null
  const frameUrl = hideToolbar ? `${url}#toolbar=0` : url
  const pageCount = pages.file === file ? pages.count : undefined

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-lg border border-slate-200', className)}>
      <div className="relative bg-slate-100" style={{ height }}>
        {loadedUrl !== frameUrl && <span aria-hidden="true" className="absolute inset-0 bg-slate-200 motion-safe:animate-pulse" />}
        <iframe key={frameUrl} src={frameUrl} title={`${name} (PDF preview)`} onLoad={() => setLoadedUrl(frameUrl)} className="relative size-full" />
      </div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-slate-200 px-3 py-2 text-xs text-slate-500">
        <span className="tabular-nums">
          PDF{pageCount ? ` · ${pageCount} ${pageCount === 1 ? 'page' : 'pages'}` : ''}
          {file && ` · ${formatBytes(file.size)}`}
        </span>
        <a href={url} target="_blank" rel="noopener noreferrer" className="ml-auto inline-flex items-center gap-1 font-medium text-blue-700 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600">
          Open in new tab
          <HiArrowTopRightOnSquare aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </div>
  )
}
