/*
  Retry a failed upload.
  Usage:
    <UploadRetryButton fileName={item.name} onRetry={() => retry(item.id)} />
    <UploadRetryButton onRetry={retryAll} label="Retry all" variant="text" />
    <UploadRetryButton onRetry={retry} attempts={tries} maxAttempts={3} />   // disabled after 3 tries
*/
import { HiArrowPath } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type UploadRetryButtonProps = {
  onRetry: () => void
  fileName?: string
  label?: string
  variant?: 'icon' | 'text'
  size?: 'sm' | 'md'
  attempts?: number
  maxAttempts?: number
  disabled?: boolean
  className?: string
}

export function UploadRetryButton({ onRetry, fileName, label = 'Retry', variant = 'icon', size = 'sm', attempts = 0, maxAttempts, disabled = false, className }: UploadRetryButtonProps) {
  const exhausted = maxAttempts != null && attempts >= maxAttempts
  const name = fileName ? `${label} upload of ${fileName}` : label
  return (
    <button
      type="button"
      onClick={onRetry}
      disabled={disabled || exhausted}
      aria-label={variant === 'icon' ? name : undefined}
      title={exhausted ? 'Too many attempts. Remove the file and try another.' : variant === 'icon' ? name : undefined}
      className={cn(
        'inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? 'h-8 text-[13px]' : 'h-9 text-sm',
        variant === 'icon' ? (size === 'sm' ? 'w-8' : 'w-9') : 'px-2.5',
        className,
      )}
    >
      <HiArrowPath aria-hidden="true" className="size-4" />
      {variant === 'text' && label}
    </button>
  )
}
