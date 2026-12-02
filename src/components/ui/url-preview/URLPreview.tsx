/*
  Small card for a link: site letter, domain, path, secure / not secure, Open and Copy.
  Nothing is loaded from the site (no favicon or page fetch), so the link stays private until opened.
  Usage:
    <URLPreview url="https://github.com/octocat" />
    <URLPreview url={link} label="GitHub" onRemove={() => setLink('')} />
*/
import { HiArrowTopRightOnSquare, HiExclamationTriangle, HiLockClosed, HiXMark } from 'react-icons/hi2'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export type URLPreviewProps = {
  url: string
  /** Shown above the domain, e.g. "GitHub". */
  label?: string
  onRemove?: () => void
  /** Copy button. Default true. */
  showCopy?: boolean
  className?: string
}

function parseUrl(url: string) {
  try {
    return new URL(url)
  } catch {
    return null
  }
}

export function URLPreview({ url, label, onRemove, showCopy = true, className }: URLPreviewProps) {
  const parsed = parseUrl(url)
  if (!parsed) return null
  const host = parsed.hostname.replace(/^www\./, '')
  const path = `${parsed.pathname}${parsed.search}`.replace(/\/$/, '')
  const secure = parsed.protocol === 'https:'

  return (
    <div className={cn('flex items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-2.5', className)}>
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white text-sm font-semibold text-slate-700 uppercase border border-slate-200">
        {host[0]}
      </span>
      <div className="min-w-0 flex-1">
        {label && <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{label}</p>}
        <p className="flex items-center gap-1 truncate text-sm font-medium text-slate-800">
          {secure ? (
            <HiLockClosed aria-label="Secure link" className="size-3.5 shrink-0 text-green-600" />
          ) : (
            <HiExclamationTriangle aria-label="Not secure" className="size-3.5 shrink-0 text-amber-600" />
          )}
          {host}
          {path && <span className="truncate font-normal text-slate-500">{path}</span>}
        </p>
      </div>
      <a
        href={parsed.href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-7 shrink-0 items-center gap-1 rounded-md px-2 text-xs font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600"
      >
        Open <HiArrowTopRightOnSquare aria-hidden="true" className="size-3.5" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
      {showCopy && <CopyButton value={parsed.href} ariaLabel={`Copy ${label ?? 'link'}`} size="sm" />}
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={`Remove ${label ?? 'link'}`} className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700">
          <HiXMark aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  )
}
