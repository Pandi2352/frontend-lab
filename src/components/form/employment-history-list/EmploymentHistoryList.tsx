/*
  Read-only timeline of jobs, newest first, with each duration and the total.
  Usage:
    <EmploymentHistoryList items={[{ company: 'Zoho', designation: 'Engineer', start, end: null, current: true }]} />
*/
import { formatDuration, startOfDay, compareDay, getDuration } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type EmploymentHistoryItem = {
  company: string
  designation?: string
  start: Date | null
  end: Date | null
  current?: boolean
  location?: string
  type?: string
}

export type EmploymentHistoryListProps = {
  items: EmploymentHistoryItem[]
  /** Show "Total: …" (overlaps are counted once). Default true. */
  showTotal?: boolean
  emptyText?: string
  className?: string
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

/** Total months worked; overlapping jobs are counted once. */
function totalMonths(items: EmploymentHistoryItem[]) {
  const today = startOfDay(new Date())
  const ranges = items
    .filter((item) => item.start)
    .map((item) => [item.start as Date, item.current || !item.end ? today : item.end] as const)
    .sort((a, b) => compareDay(a[0], b[0]))
  let months = 0
  let cursor: Date | null = null
  for (const [start, end] of ranges) {
    const from: Date = cursor && compareDay(cursor, start) > 0 ? cursor : start
    if (compareDay(end, from) > 0) {
      const d = getDuration(from, end)
      months += d.years * 12 + d.months
      cursor = end
    }
  }
  return months
}

export function EmploymentHistoryList({ items, showTotal = true, emptyText = 'No work experience added', className }: EmploymentHistoryListProps) {
  const sorted = [...items].filter((item) => item.company).sort((a, b) => (b.start?.getTime() ?? 0) - (a.start?.getTime() ?? 0))
  if (!sorted.length) return <p className={cn('text-sm text-slate-500', className)}>{emptyText}</p>

  const months = totalMonths(sorted)
  const today = startOfDay(new Date())

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <ol className="relative flex flex-col gap-4 border-l border-slate-200 pl-5">
        {sorted.map((item, index) => {
          const end = item.current ? today : item.end
          const duration = item.start && end && compareDay(end, item.start) > 0 ? formatDuration(item.start, end) : null
          return (
            <li key={`${item.company}-${index}`} className="relative">
              {/* Dot on the line; filled for the current job */}
              <span
                aria-hidden="true"
                className={cn('absolute top-1.5 -left-[26px] size-2.5 rounded-full border-2', item.current ? 'border-blue-600 bg-blue-600' : 'border-slate-400 bg-white')}
              />
              <p className="text-sm font-medium text-slate-900">
                {item.designation ? `${item.designation} · ` : ''}
                {item.company}
                {item.current && <span className="ml-1.5 rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold text-blue-700 uppercase">Current</span>}
              </p>
              <p className="text-xs text-slate-500">
                {item.start ? monthYear.format(item.start) : '?'} – {item.current ? 'Present' : item.end ? monthYear.format(item.end) : '?'}
                {duration && ` · ${duration}`}
                {item.location && ` · ${item.location}`}
              </p>
            </li>
          )
        })}
      </ol>
      {showTotal && (
        <p className="text-xs font-medium text-slate-600">
          Total: {Math.floor(months / 12)} years {months % 12} months
        </p>
      )}
    </div>
  )
}
