/*
  Cancel an upload that is running or waiting.
  Usage:
    <UploadCancelButton fileName={item.name} onCancel={() => cancel(item.id)} />
    <UploadCancelButton onCancel={cancelAll} label="Cancel all" variant="text" />
    <UploadCancelButton onCancel={cancel} progress={item.progress} confirmAbove={50} />
  - confirmAbove: when the upload is past that %, the first click asks "Cancel?" (second click cancels).
*/
import { useEffect, useState } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type UploadCancelButtonProps = {
  onCancel: () => void
  fileName?: string
  label?: string
  variant?: 'icon' | 'text'
  size?: 'sm' | 'md'
  progress?: number
  /** Ask once when progress is above this %. */
  confirmAbove?: number
  disabled?: boolean
  className?: string
}

export function UploadCancelButton({ onCancel, fileName, label = 'Cancel', variant = 'icon', size = 'sm', progress = 0, confirmAbove, disabled = false, className }: UploadCancelButtonProps) {
  const [asking, setAsking] = useState(false)

  useEffect(() => {
    if (!asking) return
    const timer = setTimeout(() => setAsking(false), 4000)
    return () => clearTimeout(timer)
  }, [asking])

  const click = () => {
    if (confirmAbove != null && progress > confirmAbove && !asking) {
      setAsking(true)
      return
    }
    setAsking(false)
    onCancel()
  }

  const name = fileName ? `${label} upload of ${fileName}` : label
  return (
    <button
      type="button"
      onClick={click}
      onBlur={() => setAsking(false)}
      disabled={disabled}
      aria-label={variant === 'icon' && !asking ? name : undefined}
      title={variant === 'icon' && !asking ? name : undefined}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md font-medium transition-colors focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-sm',
        asking ? 'bg-red-50 px-2 text-red-700' : 'text-slate-600 hover:bg-red-50 hover:text-red-700',
        !asking && (variant === 'icon' ? (size === 'sm' ? 'w-8' : 'w-9') : 'px-2.5'),
        className,
      )}
    >
      {asking ? (
        <>
          Cancel upload?
          <span className="sr-only"> Press again to cancel{fileName ? ` ${fileName}` : ''}</span>
        </>
      ) : (
        <>
          <HiXMark aria-hidden="true" className="size-4" />
          {variant === 'text' && label}
        </>
      )}
      <span className="sr-only" aria-live="polite">
        {asking ? 'Press again to cancel the upload' : ''}
      </span>
    </button>
  )
}
