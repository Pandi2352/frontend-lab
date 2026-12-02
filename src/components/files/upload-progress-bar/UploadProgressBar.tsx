/*
  Progress bar for one upload, colored by status.
  Usage:
    <UploadProgressBar progress={item.progress} status={item.status} fileName={item.name} />
  - uploading blue · paused amber · scanning pulsing (server is checking) · success green · error / canceled red.
  - role="progressbar" named "Uploading resume.pdf".
*/
import { cn } from '@/lib/cn'
import type { UploadStatus } from '@/lib/files'

export type UploadProgressBarProps = {
  /** 0–100 */
  progress: number
  status?: UploadStatus
  /** For the accessible name. */
  fileName?: string
  size?: 'xs' | 'sm' | 'md'
  className?: string
}

const colors: Record<UploadStatus, string> = {
  queued: 'bg-slate-400',
  uploading: 'bg-blue-600',
  paused: 'bg-amber-500',
  scanning: 'bg-blue-600 motion-safe:animate-pulse',
  success: 'bg-green-600',
  error: 'bg-red-600',
  canceled: 'bg-slate-400',
}
const heights = { xs: 'h-1', sm: 'h-1.5', md: 'h-2' }
const words: Record<UploadStatus, string> = {
  queued: 'waiting',
  uploading: 'uploading',
  paused: 'paused',
  scanning: 'checking',
  success: 'done',
  error: 'failed',
  canceled: 'canceled',
}

export function UploadProgressBar({ progress, status = 'uploading', fileName, size = 'sm', className }: UploadProgressBarProps) {
  const value = Math.min(100, Math.max(0, Math.round(progress)))
  return (
    <div
      role="progressbar"
      aria-label={fileName ? `Upload of ${fileName}` : 'Upload progress'}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%, ${words[status]}`}
      className={cn('w-full overflow-hidden rounded-full bg-slate-200', heights[size], className)}
    >
      <div
        className={cn('h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none', colors[status])}
        style={{ width: `${status === 'error' || status === 'canceled' ? Math.max(value, 100) : value}%` }}
      />
    </div>
  )
}
