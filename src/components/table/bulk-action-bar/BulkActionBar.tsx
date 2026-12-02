/*
  Bar shown while rows are selected: count, "select all matching", actions, clear.
  Usage:
    <BulkActionBar count={selected.size} total={total} allMatching={allMatching}
      onSelectAllMatching={…} onClear={…}>
      <Button size="sm" variant="danger" onClick={…}>Delete</Button>
    </BulkActionBar>
  - Region with a label; the count is announced. Sticks to the bottom of the screen on phones.
*/
import type { ReactNode } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type BulkActionBarProps = {
  /** Selected rows (ignored when allMatching). */
  count: number
  /** Rows matching the current filters. */
  total: number
  allMatching?: boolean
  onSelectAllMatching?: () => void
  onClear: () => void
  itemName?: string
  children?: ReactNode
  className?: string
}

export function BulkActionBar({ count, total, allMatching = false, onSelectAllMatching, onClear, itemName = 'rows', children, className }: BulkActionBarProps) {
  if (count === 0 && !allMatching) return null
  const shown = allMatching ? total : count
  return (
    <section
      aria-label="Bulk actions"
      className={cn(
        'z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5',
        'max-md:fixed max-md:inset-x-3 max-md:bottom-3',
        className,
      )}
    >
      <p aria-live="polite" className="text-sm text-blue-950">
        <span className="font-semibold tabular-nums">{shown.toLocaleString()}</span> {itemName} selected
        {!allMatching && onSelectAllMatching && total > count && (
          <>
            {' · '}
            <button type="button" onClick={onSelectAllMatching} className="cursor-pointer font-medium text-blue-700 underline-offset-2 hover:underline">
              Select all {total.toLocaleString()} matching
            </button>
          </>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-2 md:ml-auto">{children}</div>
      <button type="button" aria-label="Clear selection" onClick={onClear} className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md text-blue-800 hover:bg-blue-100 max-md:ml-auto">
        <HiXMark aria-hidden="true" className="size-4" />
      </button>
    </section>
  )
}
