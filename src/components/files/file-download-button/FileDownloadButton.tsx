/*
  Download a picked file, or a stored file through a secure fetch.
  Usage:
    <FileDownloadButton file={file} />                                     // local File
    <FileDownloadButton url={item.url} fileName={item.name} headers={{ Authorization: `Bearer ${token}` }} />
    <FileDownloadButton file={file} variant="text" />
  - Stored files are fetched with the user's cookies / header, never by putting a token in the link.
  - Expired signed links (expiresAt in the past) are not tried; onExpired can fetch a fresh link.
  - Loading spinner while fetching, error text if it fails.
*/
import { useState } from 'react'
import { HiArrowDownTray } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { downloadFile } from '@/lib/files'

export type FileDownloadButtonProps = {
  file?: Blob & { name?: string }
  url?: string
  fileName?: string
  headers?: Record<string, string>
  /** Signed link expiry (ms timestamp). */
  expiresAt?: number
  /** Return a fresh signed URL when the old one expired. */
  onExpired?: () => Promise<string>
  variant?: 'icon' | 'text'
  size?: 'sm' | 'md'
  disabled?: boolean
  className?: string
}

export function FileDownloadButton({ file, url, fileName, headers, expiresAt, onExpired, variant = 'icon', size = 'sm', disabled = false, className }: FileDownloadButtonProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle')
  const name = fileName ?? file?.name ?? 'download'

  const download = async () => {
    setState('loading')
    try {
      if (file) await downloadFile(file, name)
      else if (url) {
        const expired = expiresAt != null && expiresAt < Date.now()
        if (expired && !onExpired) throw new Error('Link expired')
        await downloadFile(expired && onExpired ? await onExpired() : url, name, { headers })
      }
      setState('idle')
    } catch {
      setState('error')
    }
  }

  const label = state === 'error' ? `Download of ${name} failed, try again` : `Download ${name}`
  return (
    <span className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => void download()}
        disabled={disabled || state === 'loading' || (!file && !url)}
        aria-label={variant === 'icon' ? label : undefined}
        aria-busy={state === 'loading' || undefined}
        title={variant === 'icon' ? label : undefined}
        className={cn(
          'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
          size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-sm',
          variant === 'icon' ? (size === 'sm' ? 'w-8' : 'w-9') : 'px-2.5',
          state === 'error' && 'text-red-700',
          className,
        )}
      >
        {state === 'loading' ? (
          <span aria-hidden="true" className="size-4 rounded-full border-2 border-slate-400 border-t-transparent motion-safe:animate-spin" />
        ) : (
          <HiArrowDownTray aria-hidden="true" className="size-4" />
        )}
        {variant === 'text' && (state === 'loading' ? 'Downloading…' : 'Download')}
      </button>
      {state === 'error' && variant === 'text' && <span className="text-[13px] text-red-600">Download failed</span>}
      <span className="sr-only" aria-live="polite">
        {state === 'error' ? 'Download failed' : ''}
      </span>
    </span>
  )
}
