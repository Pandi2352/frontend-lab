/*
  Panel of uploads that are not finished: waiting, uploading, paused, checking or failed.
  Usage:
    const queue = useUploadQueue({ items, onChange: setItems })
    <UploadQueue items={items} onPause={queue.pause} onResume={queue.resume} onCancel={queue.cancel} onRetry={queue.retry} onRemove={queue.remove} />
  - Header: "Uploading 2 of 5 · 40%" with the overall bar, Cancel all / Retry all.
  - Collapsible; hidden when nothing is pending.
*/
import { useState } from 'react'
import { HiArrowPath, HiChevronDown, HiPause, HiPlay, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import type { UploadItem } from '@/lib/files'
import { FileIcon } from '@/components/files/file-icon'
import { UploadProgressBar } from '@/components/files/upload-progress-bar'
import { UploadStatus } from '@/components/files/upload-status'
import { UploadProgress } from '@/components/files/upload-progress'

export type UploadQueueProps = {
  items: UploadItem[]
  onPause?: (id: string) => void
  onResume?: (id: string) => void
  onCancel?: (id: string) => void
  onRetry?: (id: string) => void
  onRemove?: (id: string) => void
  /** Also list finished uploads. Default false. */
  showFinished?: boolean
  title?: string
  defaultCollapsed?: boolean
  className?: string
}

const pending = (item: UploadItem) => item.status !== 'success'
const iconButton =
  'inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600'

export function UploadQueue({ items, onPause, onResume, onCancel, onRetry, onRemove, showFinished = false, title = 'Uploads', defaultCollapsed = false, className }: UploadQueueProps) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed)
  const shown = showFinished ? items : items.filter(pending)
  if (!shown.length) return null

  const active = items.filter((i) => i.status === 'uploading' || i.status === 'scanning' || i.status === 'queued')
  const failed = items.filter((i) => i.status === 'error' || i.status === 'canceled')
  const totalBytes = items.reduce((sum, i) => sum + i.file.size, 0)
  const overall = totalBytes ? Math.round(items.reduce((sum, i) => sum + (i.file.size * i.progress) / 100, 0) / (totalBytes / 100)) : 0
  const done = items.filter((i) => i.status === 'success').length

  return (
    <section aria-label={title} className={cn('rounded-lg border border-slate-200', className)}>
      <div className="flex items-center gap-2 px-3 py-2">
        <button
          type="button"
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left text-sm font-medium text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <HiChevronDown aria-hidden="true" className={cn('size-4 shrink-0 text-slate-500 transition-transform', collapsed && '-rotate-90')} />
          <span className="truncate">
            {active.length ? `Uploading ${done + 1 > items.length ? items.length : done + 1} of ${items.length}` : failed.length ? `${failed.length} ${failed.length === 1 ? 'upload' : 'uploads'} need attention` : title}
          </span>
          <span className="text-xs font-normal text-slate-500 tabular-nums">{overall}%</span>
        </button>
        {failed.length > 1 && onRetry && (
          <button type="button" onClick={() => failed.forEach((i) => onRetry(i.id))} className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-slate-700 hover:bg-slate-100">
            <HiArrowPath aria-hidden="true" className="size-4" />
            Retry all
          </button>
        )}
        {active.length > 1 && onCancel && (
          <button type="button" onClick={() => active.forEach((i) => onCancel(i.id))} className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md px-2 text-[13px] font-medium text-red-700 hover:bg-red-50">
            Cancel all
          </button>
        )}
      </div>
      <UploadProgressBar progress={overall} status={failed.length && !active.length ? 'error' : 'uploading'} size="xs" className="rounded-none" fileName="all files" />

      {!collapsed && (
        <ul className="divide-y divide-slate-100">
          {shown.map((item) => {
            const running = item.status === 'uploading' || item.status === 'scanning'
            return (
              <li key={item.id} className="flex items-center gap-3 px-3 py-2">
                <FileIcon file={item.file} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span title={item.name} className="min-w-0 flex-1 truncate text-[13px] font-medium text-slate-800">
                      {item.name}
                    </span>
                    <UploadStatus status={item.status} iconOnly={running} />
                  </div>
                  {item.status === 'error' ? (
                    <p className="truncate text-xs text-red-600">{item.error}</p>
                  ) : (
                    item.status !== 'canceled' && (
                      <>
                        <UploadProgressBar progress={item.progress} status={item.status} fileName={item.name} size="xs" className="mt-1" />
                        {running && <UploadProgress progress={item.progress} total={item.file.size} speed={item.speed} fileName={item.name} className="mt-0.5" />}
                      </>
                    )
                  )}
                </div>
                <div className="flex gap-0.5">
                  {item.status === 'uploading' && onPause && (
                    <button type="button" aria-label={`Pause ${item.name}`} onClick={() => onPause(item.id)} className={iconButton}>
                      <HiPause aria-hidden="true" className="size-4" />
                    </button>
                  )}
                  {item.status === 'paused' && onResume && (
                    <button type="button" aria-label={`Resume ${item.name}`} onClick={() => onResume(item.id)} className={iconButton}>
                      <HiPlay aria-hidden="true" className="size-4" />
                    </button>
                  )}
                  {(item.status === 'error' || item.status === 'canceled') && onRetry && (
                    <button type="button" aria-label={`Retry ${item.name}`} onClick={() => onRetry(item.id)} className={iconButton}>
                      <HiArrowPath aria-hidden="true" className="size-4" />
                    </button>
                  )}
                  {['queued', 'uploading', 'paused', 'scanning'].includes(item.status) && onCancel ? (
                    <button type="button" aria-label={`Cancel ${item.name}`} onClick={() => onCancel(item.id)} className={cn(iconButton, 'hover:bg-red-50 hover:text-red-700')}>
                      <HiXMark aria-hidden="true" className="size-4" />
                    </button>
                  ) : (
                    onRemove && (
                      <button type="button" aria-label={`Remove ${item.name}`} onClick={() => onRemove(item.id)} className={cn(iconButton, 'hover:bg-red-50 hover:text-red-700')}>
                        <HiXMark aria-hidden="true" className="size-4" />
                      </button>
                    )
                  )}
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
