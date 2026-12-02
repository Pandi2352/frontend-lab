/*
  Pagination for server-paged tables.
  Usage:
    <TablePagination page={page} pageSize={size} total={total} onPageChange={setPage} onPageSizeChange={setSize} />
  - "Showing 26–50 of 500", page size select, first / previous / numbers with … / next / last.
  - Phones: "Page 2 of 20" with previous / next only.
  - Current page has aria-current="page"; disabled ends; announced politely.
*/
import { HiChevronDoubleLeft, HiChevronDoubleRight, HiChevronLeft, HiChevronRight } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type TablePaginationProps = {
  page: number
  pageSize: number
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange?: (size: number) => void
  pageSizeOptions?: number[]
  /** Page numbers shown on each side of the current one. Default 1. */
  siblings?: number
  /** Item name for the summary ("employees"). */
  itemName?: string
  disabled?: boolean
  className?: string
}

/** [1, '…', 4, 5, 6, '…', 20] */
function pageItems(page: number, pageCount: number, siblings: number): (number | '…')[] {
  const items: (number | '…')[] = []
  const start = Math.max(2, page - siblings)
  const end = Math.min(pageCount - 1, page + siblings)
  items.push(1)
  if (start > 2) items.push('…')
  for (let p = start; p <= end; p++) items.push(p)
  if (end < pageCount - 1) items.push('…')
  if (pageCount > 1) items.push(pageCount)
  return items
}

const navButton =
  'inline-flex size-9 cursor-pointer items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-40'

export function TablePagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  siblings = 1,
  itemName = 'results',
  disabled = false,
  className,
}: TablePaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const current = Math.min(Math.max(page, 1), pageCount)
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1
  const to = Math.min(current * pageSize, total)
  const go = (p: number) => !disabled && p !== current && p >= 1 && p <= pageCount && onPageChange(p)

  return (
    <nav aria-label="Pagination" className={cn('flex flex-wrap items-center justify-between gap-3', className)}>
      <div className="flex items-center gap-3 text-sm text-slate-600">
        <p aria-live="polite" className="tabular-nums">
          {total === 0 ? (
            `No ${itemName}`
          ) : (
            <>
              Showing <span className="font-medium text-slate-900">{from}</span>–<span className="font-medium text-slate-900">{to}</span> of{' '}
              <span className="font-medium text-slate-900">{total.toLocaleString()}</span> {itemName}
            </>
          )}
        </p>
        {onPageSizeChange && (
          <label className="hidden items-center gap-2 sm:flex">
            <span>Rows</span>
            <select
              value={pageSize}
              disabled={disabled}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-800 focus-visible:border-blue-600 focus-visible:outline-none"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div className="flex items-center gap-1">
        <button type="button" aria-label="First page" disabled={disabled || current === 1} onClick={() => go(1)} className={cn(navButton, 'hidden sm:inline-flex')}>
          <HiChevronDoubleLeft aria-hidden="true" className="size-4" />
        </button>
        <button type="button" aria-label="Previous page" disabled={disabled || current === 1} onClick={() => go(current - 1)} className={navButton}>
          <HiChevronLeft aria-hidden="true" className="size-4" />
        </button>

        <span className="px-2 text-sm text-slate-700 tabular-nums sm:hidden">
          Page {current} of {pageCount}
        </span>
        <ul className="hidden items-center gap-1 sm:flex">
          {pageItems(current, pageCount, siblings).map((item, i) =>
            item === '…' ? (
              <li key={`gap-${i}`} aria-hidden="true" className="px-1 text-slate-400">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  aria-label={`Page ${item}`}
                  aria-current={item === current ? 'page' : undefined}
                  disabled={disabled}
                  onClick={() => go(item)}
                  className={cn(
                    'inline-flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-md px-2 text-sm tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed',
                    item === current ? 'bg-blue-600 font-semibold text-white' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50',
                  )}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ul>

        <button type="button" aria-label="Next page" disabled={disabled || current === pageCount} onClick={() => go(current + 1)} className={navButton}>
          <HiChevronRight aria-hidden="true" className="size-4" />
        </button>
        <button type="button" aria-label="Last page" disabled={disabled || current === pageCount} onClick={() => go(pageCount)} className={cn(navButton, 'hidden sm:inline-flex')}>
          <HiChevronDoubleRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    </nav>
  )
}
