/*
  Upload numbers: percent, bytes, speed and time left.
  Usage:
    <UploadProgress progress={item.progress} total={item.file.size} speed={item.speed} />
    // "45% · 1.3 MB of 3 MB · 820 KB/s · 2 s left"
  - Screen readers hear it every 25% (not every tick).
*/
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { formatBytes, formatSeconds } from '@/lib/files'

export type UploadProgressProps = {
  /** 0–100 */
  progress: number
  /** File size in bytes. */
  total?: number
  /** Bytes per second. */
  speed?: number
  fileName?: string
  /** Show the big percentage only. */
  compact?: boolean
  className?: string
}

export function UploadProgress({ progress, total, speed, fileName, compact = false, className }: UploadProgressProps) {
  const percent = Math.min(100, Math.max(0, Math.round(progress)))
  const loaded = total != null ? (total * percent) / 100 : undefined
  const secondsLeft = speed && total != null && loaded != null && speed > 0 ? (total - loaded) / speed : undefined

  // Announce in 25% steps only.
  const step = Math.floor(percent / 25) * 25
  const [announced, setAnnounced] = useState(step)
  if (step !== announced) setAnnounced(step)

  const parts = compact
    ? []
    : [
        total != null && loaded != null && `${formatBytes(loaded)} of ${formatBytes(total)}`,
        speed != null && speed > 0 && `${formatBytes(speed)}/s`,
        secondsLeft != null && percent < 100 && `${formatSeconds(secondsLeft)} left`,
      ].filter(Boolean)

  return (
    <p className={cn('text-xs text-slate-500 tabular-nums', className)}>
      <span className="font-medium text-slate-700">{percent}%</span>
      {parts.length > 0 && ` · ${parts.join(' · ')}`}
      <span className="sr-only" aria-live="polite">
        {fileName ? `${fileName} ` : ''}
        {announced}% uploaded
      </span>
    </p>
  )
}
