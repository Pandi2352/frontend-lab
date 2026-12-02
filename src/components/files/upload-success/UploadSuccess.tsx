/*
  Success message after uploads finish.
  Usage:
    <UploadSuccess fileName="resume.pdf" href={item.url} />
    <UploadSuccess count={3} onDismiss={() => setShow(false)} autoHideMs={5000} />
  - role="status" so it is announced politely.
  - autoHideMs hides it after a while (pauses while hovered or focused).
*/
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HiArrowTopRightOnSquare, HiCheckCircle, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type UploadSuccessProps = {
  fileName?: string
  /** Number of files (for "3 files uploaded"). */
  count?: number
  /** Custom text. */
  message?: ReactNode
  /** Link to the stored file. */
  href?: string
  onDismiss?: () => void
  /** Hide after this many ms (calls onDismiss). */
  autoHideMs?: number
  variant?: 'inline' | 'box'
  className?: string
}

export function UploadSuccess({ fileName, count, message, href, onDismiss, autoHideMs, variant = 'box', className }: UploadSuccessProps) {
  const [paused, setPaused] = useState(false)
  const onDismissRef = useRef(onDismiss)
  useEffect(() => {
    onDismissRef.current = onDismiss
  })
  useEffect(() => {
    if (!autoHideMs || paused) return
    const timer = setTimeout(() => onDismissRef.current?.(), autoHideMs)
    return () => clearTimeout(timer)
  }, [autoHideMs, paused])

  const text = message ?? (count != null && count !== 1 ? `${count} files uploaded` : fileName ? `${fileName} uploaded` : 'Upload complete')

  return (
    <div
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn('flex items-center gap-2 text-sm text-green-800', variant === 'box' && 'rounded-lg border border-green-200 bg-green-50 px-3 py-2', className)}
    >
      <HiCheckCircle aria-hidden="true" className="size-5 shrink-0 text-green-600" />
      <span className="min-w-0 flex-1 truncate">{text}</span>
      {href && (
        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 text-[13px] font-medium text-green-800 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-blue-600">
          View
          <HiArrowTopRightOnSquare aria-hidden="true" className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {onDismiss && (
        <button type="button" aria-label="Dismiss" onClick={onDismiss} className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-green-700 hover:bg-green-100 focus-visible:outline-2 focus-visible:outline-blue-600">
          <HiXMark aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  )
}
