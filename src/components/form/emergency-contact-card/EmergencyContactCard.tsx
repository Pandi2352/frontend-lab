/*
  A card around one emergency contact. You put the fields inside (name, relationship, phone …),
  the card gives the header, status, summary, collapse, clear and remove.
  Usage:
    <EmergencyContactCard
      index={0}
      summary={{ name: 'Asha Kumar', relationship: 'Mother', phone: '+91 98765 43210' }}
      complete={isComplete}
      hasError={hasErrors}
      onClear={() => resetContact(0)}
      onRemove={contacts.length > 1 ? () => remove(0) : undefined}
    >
      <Input label="Full name" … />
      <RelationshipSelect … />
      <PhoneInput … />
    </EmergencyContactCard>
*/
import { useId, useState, type ReactNode } from 'react'
import { HiChevronDown, HiExclamationCircle, HiCheckCircle, HiLifebuoy, HiPhone, HiTrash } from 'react-icons/hi2'
import { IconAddon } from '@/components/ui/icon-addon'
import { ClearButton } from '@/components/ui/clear-button'
import { CopyButton } from '@/components/ui/copy-button'
import { cn } from '@/lib/cn'

export type EmergencyContactSummary = {
  name?: string
  relationship?: string
  phone?: string
}

export type EmergencyContactCardProps = {
  /** 0-based position: the title becomes "Emergency contact 1", "… 2". */
  index?: number
  title?: ReactNode
  /** "Primary" tag (default: the first card). */
  primary?: boolean
  /** Filled values, shown when the card is collapsed. */
  summary?: EmergencyContactSummary
  /** All required fields filled: shows a green "Complete" tag. */
  complete?: boolean
  /** Some field has an error: red border and "Needs attention", and the card opens. */
  hasError?: boolean
  /** Clear this card's fields. */
  onClear?: () => void
  /** Remove this card. Leave undefined when it can't be removed (e.g. the last one). */
  onRemove?: () => void
  /** Start collapsed (only when complete and without errors). */
  defaultCollapsed?: boolean
  /** The fields. */
  children: ReactNode
  className?: string
}

export function EmergencyContactCard({
  index = 0,
  title,
  primary = index === 0,
  summary,
  complete = false,
  hasError = false,
  onClear,
  onRemove,
  defaultCollapsed = false,
  children,
  className,
}: EmergencyContactCardProps) {
  const headingId = useId()
  const bodyId = useId()
  const [collapsedByUser, setCollapsedByUser] = useState(defaultCollapsed)
  // A card with errors is always open, so the messages can be seen.
  const collapsed = collapsedByUser && complete && !hasError
  const heading = title ?? `Emergency contact ${index + 1}`
  const summaryText = [summary?.name, summary?.relationship].filter(Boolean).join(' · ')

  return (
    <section
      aria-labelledby={headingId}
      className={cn('rounded-lg border bg-white', hasError ? 'border-red-600' : 'border-slate-300', className)}
    >
      <header className="flex flex-wrap items-center gap-3 p-3 sm:p-4">
        <IconAddon icon={<HiLifebuoy />} color={hasError ? 'red' : complete ? 'green' : 'amber'} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <h3 id={headingId} className="text-sm font-semibold text-slate-900">
              {heading}
            </h3>
            {primary && <span className="rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold tracking-wide text-blue-700 uppercase">Primary</span>}
            {hasError ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-red-600">
                <HiExclamationCircle aria-hidden="true" className="size-3.5" />
                Needs attention
              </span>
            ) : complete ? (
              <span className="inline-flex items-center gap-0.5 text-xs font-medium text-green-700">
                <HiCheckCircle aria-hidden="true" className="size-3.5" />
                Complete
              </span>
            ) : (
              <span className="text-xs text-slate-500">Incomplete</span>
            )}
          </div>
          {/* Summary line, most useful when collapsed */}
          <p className="truncate text-[13px] text-slate-500">{summaryText || 'Someone we can call in an emergency'}</p>
        </div>

        <div className="flex items-center gap-1">
          {onClear && <ClearButton onClear={onClear} text="Clear" label={`Clear ${heading}`} size="md" />}
          {onRemove && (
            <button
              type="button"
              onClick={onRemove}
              aria-label={`Remove ${heading}`}
              title="Remove"
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiTrash aria-hidden="true" className="size-4" />
            </button>
          )}
          {complete && !hasError && (
            <button
              type="button"
              onClick={() => setCollapsedByUser((v) => !v)}
              aria-expanded={!collapsed}
              aria-controls={bodyId}
              aria-label={collapsed ? `Show ${heading}` : `Hide ${heading}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiChevronDown aria-hidden="true" className={cn('size-4 transition-transform', !collapsed && 'rotate-180')} />
            </button>
          )}
        </div>
      </header>

      {collapsed ? (
        summary?.phone && (
          <div className="flex items-center gap-2 border-t border-slate-200 px-4 py-2.5 text-sm text-slate-700">
            <HiPhone aria-hidden="true" className="size-4 text-slate-400" />
            <span className="tabular-nums">{summary.phone}</span>
            <CopyButton value={summary.phone} ariaLabel={`Copy phone number of ${summary.name ?? heading}`} size="sm" />
          </div>
        )
      ) : (
        <div id={bodyId} className="grid gap-4 border-t border-slate-200 p-3 sm:grid-cols-2 sm:p-4">
          {children}
        </div>
      )}
    </section>
  )
}
