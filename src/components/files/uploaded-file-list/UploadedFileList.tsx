/*
  List of files with totals, sorting and an empty state.
  Usage:
    <UploadedFileList
      items={items}
      onRemove={queue.remove} onRetry={queue.retry} onCancel={queue.cancel} onPause={queue.pause} onResume={queue.resume}
      onRename={(id, name) => …}
    />
  - Header: "3 files · 4.2 MB" + "1 uploading" / "1 failed", sort by added, name, size, status.
  - Optional max height with its own scroll.
*/
import { useState } from 'react'
import { cn } from '@/lib/cn'
import { formatBytes, type UploadItem } from '@/lib/files'
import { scrollbarThin } from '@/lib/styles'
import { UploadedFileCard } from '@/components/files/uploaded-file-card'
import { FileEmptyState } from '@/components/files/file-empty-state'

type SortKey = 'added' | 'name' | 'size' | 'status'

export type UploadedFileListProps = {
  items: UploadItem[]
  onRemove?: (id: string) => void
  onRetry?: (id: string) => void
  onCancel?: (id: string) => void
  onPause?: (id: string) => void
  onResume?: (id: string) => void
  onRename?: (id: string, name: string) => void
  onReplace?: (id: string, file: File) => void
  replaceAccept?: string[]
  /** Show the header with totals and sort. Default true when 2+ files. */
  showSummary?: boolean
  /** Scroll inside the list after this height (px). */
  maxHeight?: number
  emptyText?: string
  /** Hide when empty instead of showing the empty state. */
  hideWhenEmpty?: boolean
  label?: string
  className?: string
}

const order: Record<string, number> = { error: 0, canceled: 1, paused: 2, uploading: 3, scanning: 4, queued: 5, success: 6 }

export function UploadedFileList({
  items,
  onRemove,
  onRetry,
  onCancel,
  onPause,
  onResume,
  onRename,
  onReplace,
  replaceAccept,
  showSummary,
  maxHeight,
  emptyText = 'No files yet',
  hideWhenEmpty = false,
  label = 'Files',
  className,
}: UploadedFileListProps) {
  const [sort, setSort] = useState<SortKey>('added')

  if (!items.length) return hideWhenEmpty ? null : <FileEmptyState title={emptyText} compact className={className} />

  const sorted =
    sort === 'added'
      ? items
      : [...items].sort((a, b) =>
          sort === 'name' ? a.name.localeCompare(b.name) : sort === 'size' ? b.file.size - a.file.size : order[a.status] - order[b.status],
        )
  const total = items.reduce((sum, i) => sum + i.file.size, 0)
  const busy = items.filter((i) => ['queued', 'uploading', 'scanning'].includes(i.status)).length
  const failed = items.filter((i) => i.status === 'error' || i.status === 'canceled').length
  const names = items.map((i) => i.name)
  const summary = showSummary ?? items.length > 1

  return (
    <section aria-label={label} className={cn('flex flex-col gap-2', className)}>
      {summary && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-slate-500">
          <span className="tabular-nums">
            {items.length} {items.length === 1 ? 'file' : 'files'} · {formatBytes(total)}
          </span>
          {busy > 0 && <span className="text-blue-700">{busy} uploading</span>}
          {failed > 0 && <span className="text-red-600">{failed} failed</span>}
          <label className="ml-auto flex items-center gap-1.5">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="h-7 cursor-pointer rounded-md border border-slate-300 bg-white px-1.5 text-[13px] text-slate-700 focus-visible:border-blue-600 focus-visible:outline-none"
            >
              <option value="added">Added</option>
              <option value="name">Name</option>
              <option value="size">Size</option>
              <option value="status">Status</option>
            </select>
          </label>
        </div>
      )}
      <ul className={cn('flex flex-col gap-2', maxHeight ? cn('overflow-y-auto pr-1', scrollbarThin) : undefined)} style={maxHeight ? { maxHeight } : undefined}>
        {sorted.map((item) => (
          <li key={item.id}>
            <UploadedFileCard
              item={item}
              existingNames={names}
              onRemove={onRemove && (() => onRemove(item.id))}
              onRetry={onRetry && (() => onRetry(item.id))}
              onCancel={onCancel && (() => onCancel(item.id))}
              onPause={onPause && (() => onPause(item.id))}
              onResume={onResume && (() => onResume(item.id))}
              onRename={onRename && ((name) => onRename(item.id, name))}
              onReplace={onReplace && ((file) => onReplace(item.id, file))}
              replaceAccept={replaceAccept}
            />
          </li>
        ))}
      </ul>
    </section>
  )
}
