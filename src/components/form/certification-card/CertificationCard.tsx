/*
  Card for one certification: name, issuer, dates, Valid / Expiring / Expired, credential link,
  document, collapse and remove. Fields (or a CertificationForm) go inside.
  Usage:
    <CertificationCard summary={{ name, issuer, issueDate, expiryDate, noExpiry }} onRemove={…}>…</CertificationCard>
*/
import { useId, useState, type ReactNode } from 'react'
import { HiAcademicCap, HiArrowTopRightOnSquare, HiChevronDown, HiPaperClip } from 'react-icons/hi2'
import { RemoveCertificationButton } from '@/components/form/remove-certification-button'
import { cn } from '@/lib/cn'
import { certificationStatus } from './certificationStatus'

export type CertificationSummary = {
  name?: string
  issuer?: string
  issueDate?: Date | null
  expiryDate?: Date | null
  noExpiry?: boolean
  credentialUrl?: string
  document?: File | null
}

export type CertificationCardProps = {
  summary: CertificationSummary
  index?: number
  complete?: boolean
  hasError?: boolean
  onRemove?: () => void
  defaultCollapsed?: boolean
  /** Without children the card is display-only. */
  children?: ReactNode
  className?: string
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

export function CertificationCard({ summary, index = 0, complete = false, hasError = false, onRemove, defaultCollapsed = false, children, className }: CertificationCardProps) {
  const bodyId = useId()
  const [collapsedByUser, setCollapsed] = useState(defaultCollapsed)
  const collapsed = collapsedByUser && complete && !hasError
  const title = summary.name || `Certification ${index + 1}`
  const status = certificationStatus(summary)
  const dates = summary.issueDate ? `${monthYear.format(summary.issueDate)} – ${summary.noExpiry ? 'No expiry' : summary.expiryDate ? monthYear.format(summary.expiryDate) : '…'}` : null

  return (
    <section aria-label={title} className={cn('rounded-lg border bg-white', hasError ? 'border-red-600' : 'border-slate-300', className)}>
      <header className="flex flex-wrap items-center gap-3 p-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
          <HiAcademicCap className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-900">
            {title}
            {status && <span className={cn('rounded-full px-1.5 text-[11px] font-medium', status.tone)}>{status.label}</span>}
          </p>
          <p className="truncate text-xs text-slate-500">{[summary.issuer, dates].filter(Boolean).join(' · ') || 'Issuer and dates'}</p>
        </div>
        {summary.credentialUrl && (
          <a href={summary.credentialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-7 items-center gap-1 rounded px-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50">
            Verify <HiArrowTopRightOnSquare aria-hidden="true" className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        {summary.document && <HiPaperClip aria-label="Document attached" className="size-4 text-slate-500" />}
        {onRemove && <RemoveCertificationButton onRemove={onRemove} itemName={title} />}
        {complete && !hasError && children != null && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-controls={bodyId}
            aria-label={collapsed ? `Edit ${title}` : `Hide ${title}`}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <HiChevronDown aria-hidden="true" className={cn('size-4 transition-transform', !collapsed && 'rotate-180')} />
          </button>
        )}
      </header>
      {!collapsed && children != null && (
        <div id={bodyId} className="grid gap-4 border-t border-slate-200 p-3 sm:grid-cols-2">
          {children}
        </div>
      )}
    </section>
  )
}
