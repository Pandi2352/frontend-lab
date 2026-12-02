/*
  File size in a readable unit, with optional limit, progress and compression savings.
  Usage:
    <FileSizeDisplay bytes={file.size} />                               // "1.2 MB"
    <FileSizeDisplay bytes={file.size} max={5 * 1024 * 1024} />         // "6.1 MB of 5 MB max" in red when too big
    <FileSizeDisplay bytes={file.size} loaded={loadedBytes} />         // "1.2 MB / 3 MB"
    <FileSizeDisplay bytes={compressed.size} original={file.size} />   // "420 KB (was 2.4 MB, −83%)"
*/
import { cn } from '@/lib/cn'
import { formatBytes } from '@/lib/files'

export type FileSizeDisplayProps = {
  bytes: number
  /** Size limit: shows "of 5 MB max" and turns red when over. */
  max?: number
  /** Bytes uploaded so far. */
  loaded?: number
  /** Size before compression. */
  original?: number
  size?: 'xs' | 'sm'
  className?: string
}

export function FileSizeDisplay({ bytes, max, loaded, original, size = 'sm', className }: FileSizeDisplayProps) {
  const over = max != null && bytes > max
  const saved = original != null && original > bytes ? Math.round((1 - bytes / original) * 100) : 0

  return (
    <span className={cn('tabular-nums', size === 'xs' ? 'text-xs' : 'text-[13px]', over ? 'text-red-600' : 'text-slate-500', className)}>
      {loaded != null && loaded < bytes ? `${formatBytes(loaded)} / ${formatBytes(bytes)}` : formatBytes(bytes)}
      {max != null && <span>{over ? ` – over the ${formatBytes(max)} limit` : ` of ${formatBytes(max)} max`}</span>}
      {saved > 0 && (
        <span className="text-green-700">
          {' '}
          (was {formatBytes(original!)}, −{saved}%)
        </span>
      )}
    </span>
  )
}
