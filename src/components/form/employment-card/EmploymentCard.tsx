/*
  Card around one job. You put the fields inside; the card gives the header, summary, duration,
  status, collapse and a remove button.
  Usage:
    <EmploymentCard index={1} summary={{ company, designation, start, end }} complete={ok} onRemove={() => remove(1)}>
      <CompanyAutocomplete … />
      <DesignationInput … />
    </EmploymentCard>
*/
import { useId, useState, type ReactNode } from 'react'
import { HiBriefcase, HiCheckCircle, HiChevronDown, HiExclamationCircle } from 'react-icons/hi2'
import { IconAddon } from '@/components/ui/icon-addon'
import { RemoveExperienceButton } from '@/components/form/remove-experience-button'
import { compareDay, formatDuration, startOfDay } from '@/components/form/date-picker'
import { cn } from '@/lib/cn'

export type EmploymentSummary = {
  company?: string
  designation?: string
  start?: Date | null
  end?: Date | null
  current?: boolean
}

export type EmploymentCardProps = {
  /** 0-based: title "Job 1", "Job 2" … unless `title` is given. */
  index?: number
  title?: ReactNode
  summary?: EmploymentSummary
  complete?: boolean
  hasError?: boolean
  /** Remove this card (asks once). Undefined = can't be removed. */
  onRemove?: () => void
  defaultCollapsed?: boolean
  children: ReactNode
  className?: string
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function EmploymentCard({
  index = 0,
  title,
  summary,
  complete = false,
  hasError = false,
  onRemove,
  defaultCollapsed = false,
  children,
  className,
}: EmploymentCardProps) {
  const headingId = useId()
  const bodyId = useId()
  const [collapsedByUser, setCollapsedByUser] = useState(defaultCollapsed)
  const collapsed = collapsedByUser && complete && !hasError
  const heading = title ?? `Job ${index + 1}`

  const end = summary?.current ? startOfDay(new Date()) : summary?.end
  const dates =
    summary?.start != null ? `${monthYear.format(summary.start)} – ${summary.current ? 'Present' : end ? monthYear.format(end) : '…'}` : null
  const duration = summary?.start && end && compareDay(end, summary.start) > 0 ? formatDuration(summary.start, end) : null
  const line = [summary?.designation, summary?.company].filter(Boolean).join(' at ')

  return (
    <section aria-labelledby={headingId} className={cn('rounded-lg border bg-white', hasError ? 'border-red-600' : 'border-slate-300', className)}>
      <header className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
        <IconAddon icon={<HiBriefcase />} color={hasError ? 'red' : complete ? 'green' : 'blue'} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 id={headingId} className="text-sm font-semibold text-slate-900">
              {heading}
            </h3>
            {hasError ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-600">
                <HiExclamationCircle aria-hidden="true" className="size-3.5" /> Needs attention
              </span>
            ) : complete ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-green-700">
                <HiCheckCircle aria-hidden="true" className="size-3.5" /> Complete
              </span>
            ) : (
              <span className="text-xs text-slate-500">Incomplete</span>
            )}
          </div>
          <p className="truncate text-[13px] text-slate-600">{line || 'Company and designation'}</p>
          {dates && (
            <p className="text-xs text-slate-500">
              {dates}
              {duration && ` · ${duration}`}
            </p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {onRemove && <RemoveExperienceButton onRemove={onRemove} itemName={String(heading)} />}
          {complete && !hasError && (
            <button
              type="button"
              onClick={() => setCollapsedByUser((v) => !v)}
              aria-expanded={!collapsed}
              aria-controls={bodyId}
              aria-label={collapsed ? `Show ${heading}` : `Hide ${heading}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiChevronDown aria-hidden="true" className={cn('size-4 transition-transform', !collapsed && 'rotate-180')} />
            </button>
          )}
        </div>
      </header>
      {!collapsed && (
        <div id={bodyId} className="grid gap-4 border-t border-slate-200 p-3 sm:grid-cols-2 sm:p-4">
          {children}
        </div>
      )}
    </section>
  )
}
