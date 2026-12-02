/*
  Status label of an upload with an icon.
  Usage:
    <UploadStatus status={item.status} />
    <UploadStatus status="uploading" progress={45} />      // "Uploading 45%"
    <UploadStatus status="error" iconOnly />                // icon with screen reader text
*/
import type { ReactNode } from 'react'
import { HiCheckCircle, HiClock, HiExclamationCircle, HiNoSymbol, HiPauseCircle, HiShieldCheck } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import type { UploadStatus as Status } from '@/lib/files'

export type UploadStatusProps = {
  status: Status
  /** Adds the percent while uploading. */
  progress?: number
  /** Custom text instead of the default. */
  label?: ReactNode
  iconOnly?: boolean
  variant?: 'text' | 'badge'
  className?: string
}

const spinner = <span className="size-3.5 rounded-full border-2 border-blue-600 border-t-transparent motion-safe:animate-spin" />

const styles: Record<Status, { text: string; color: string; badge: string; icon: ReactNode }> = {
  queued: { text: 'Waiting', color: 'text-slate-500', badge: 'bg-slate-100', icon: <HiClock /> },
  uploading: { text: 'Uploading', color: 'text-blue-700', badge: 'bg-blue-50', icon: spinner },
  paused: { text: 'Paused', color: 'text-amber-700', badge: 'bg-amber-50', icon: <HiPauseCircle /> },
  scanning: { text: 'Checking file', color: 'text-blue-700', badge: 'bg-blue-50', icon: <HiShieldCheck /> },
  success: { text: 'Uploaded', color: 'text-green-700', badge: 'bg-green-50', icon: <HiCheckCircle /> },
  error: { text: 'Failed', color: 'text-red-700', badge: 'bg-red-50', icon: <HiExclamationCircle /> },
  canceled: { text: 'Canceled', color: 'text-slate-500', badge: 'bg-slate-100', icon: <HiNoSymbol /> },
}

export function UploadStatus({ status, progress, label, iconOnly = false, variant = 'text', className }: UploadStatusProps) {
  const style = styles[status]
  const text = label ?? (status === 'uploading' && progress != null ? `${style.text} ${Math.round(progress)}%` : style.text)

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 text-xs font-medium',
        style.color,
        variant === 'badge' && !iconOnly && cn('h-5.5 rounded-full px-2', style.badge),
        className,
      )}
    >
      <span aria-hidden="true" className="inline-flex [&>svg]:size-4">
        {style.icon}
      </span>
      <span className={cn(iconOnly && 'sr-only', 'tabular-nums')}>{text}</span>
    </span>
  )
}
