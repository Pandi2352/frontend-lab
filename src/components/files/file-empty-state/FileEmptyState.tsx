/*
  "No files yet" with the rules and a browse button.
  Usage:
    <FileEmptyState accept={['.pdf', '.docx']} maxSize={5 * MB} maxFiles={5} onBrowse={openPicker} />
    <FileEmptyState title="No certificates added" compact />
*/
import type { ReactNode } from 'react'
import { HiArrowUpTray, HiDocumentPlus } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { describeAccept, formatBytes } from '@/lib/files'

export type FileEmptyStateProps = {
  title?: ReactNode
  description?: ReactNode
  accept?: string[]
  maxSize?: number
  maxFiles?: number
  /** Shows a "Browse files" button. */
  onBrowse?: () => void
  browseLabel?: string
  icon?: ReactNode
  compact?: boolean
  className?: string
}

export function FileEmptyState({ title = 'No files yet', description, accept, maxSize, maxFiles, onBrowse, browseLabel = 'Browse files', icon, compact = false, className }: FileEmptyStateProps) {
  const rules = [accept?.length && describeAccept(accept), maxSize != null && `up to ${formatBytes(maxSize)} each`, maxFiles != null && `max ${maxFiles} ${maxFiles === 1 ? 'file' : 'files'}`]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className={cn('flex items-center rounded-lg border border-dashed border-slate-300 text-center', compact ? 'gap-3 px-3 py-3 text-left' : 'flex-col gap-2 px-4 py-8', className)}>
      <span aria-hidden="true" className={cn('inline-flex shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500', compact ? 'size-9 [&>svg]:size-4' : 'size-11 [&>svg]:size-5')}>
        {icon ?? <HiDocumentPlus />}
      </span>
      <div className={cn('min-w-0', compact && 'flex-1')}>
        <p className="text-sm font-medium text-slate-800">{title}</p>
        {(description ?? rules) && <p className="text-[13px] text-slate-500">{description ?? rules}</p>}
      </div>
      {onBrowse && (
        <button
          type="button"
          onClick={onBrowse}
          className={cn(
            'inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-[13px] font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600',
            !compact && 'mt-1',
          )}
        >
          <HiArrowUpTray aria-hidden="true" className="size-4" />
          {browseLabel}
        </button>
      )}
    </div>
  )
}
