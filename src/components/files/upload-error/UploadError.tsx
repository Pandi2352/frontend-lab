/*
  Error message for a failed upload, with what to do next.
  Usage:
    <UploadError fileName={item.name} message={item.error} onRetry={() => retry(item.id)} onRemove={() => remove(item.id)} />
  - Adds a hint for common problems (network, timeout, too big, malware, canceled).
  - role="alert" so the failure is announced.
*/
import { HiArrowPath, HiTrash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type UploadErrorProps = {
  message?: string
  fileName?: string
  onRetry?: () => void
  onRemove?: () => void
  /** Retry attempts so far (shown when > 0). */
  attempts?: number
  variant?: 'inline' | 'box'
  className?: string
}

function hintFor(message = '') {
  const m = message.toLowerCase()
  if (m.includes('network') || m.includes('connection')) return 'Check your internet connection, then retry.'
  if (m.includes('timed out') || m.includes('timeout')) return 'The upload took too long. Retry on a faster connection.'
  if (m.includes('too big') || m.includes('413')) return 'Choose a smaller file.'
  if (m.includes('malware') || m.includes('virus')) return 'This file looks unsafe and was blocked. Upload a different file.'
  if (m.includes('canceled')) return 'You canceled this upload.'
  return 'Retry, or remove the file and choose another.'
}

const action =
  'inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium focus-visible:outline-2 focus-visible:outline-blue-600'

export function UploadError({ message = 'Upload failed', fileName, onRetry, onRemove, attempts = 0, variant = 'box', className }: UploadErrorProps) {
  const blocked = /malware|virus/i.test(message)
  return (
    <div role="alert" className={cn('flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]', variant === 'box' && 'rounded-lg border border-red-200 bg-red-50 px-3 py-2', className)}>
      <p className="min-w-0 flex-1 text-red-700">
        {fileName && <span className="font-medium">{fileName}: </span>}
        {message}
        <span className="block text-slate-600">
          {hintFor(message)}
          {attempts > 0 && ` (tried ${attempts + 1} times)`}
        </span>
      </p>
      <div className="flex gap-1">
        {onRetry && !blocked && (
          <button type="button" onClick={onRetry} className={cn(action, 'text-slate-700 hover:bg-white')}>
            <HiArrowPath aria-hidden="true" className="size-4" />
            Retry
          </button>
        )}
        {onRemove && (
          <button type="button" onClick={onRemove} className={cn(action, 'text-red-700 hover:bg-white')}>
            <HiTrash aria-hidden="true" className="size-4" />
            Remove
          </button>
        )}
      </div>
    </div>
  )
}
