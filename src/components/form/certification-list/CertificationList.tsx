/*
  Read-only list of certifications, newest first, with status counts (valid / expiring / expired).
  Usage:
    <CertificationList items={certs} />
*/
import { HiAcademicCap, HiArrowTopRightOnSquare } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type CertificationListItem = {
  name: string
  issuer?: string
  issueDate?: Date | null
  expiryDate?: Date | null
  noExpiry?: boolean
  credentialUrl?: string
}

export type CertificationListProps = {
  items: CertificationListItem[]
  emptyText?: string
  className?: string
}

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })

function statusOf(item: CertificationListItem) {
  if (item.noExpiry) return 'valid'
  if (!item.expiryDate) return 'valid'
  const days = (item.expiryDate.getTime() - Date.now()) / 86_400_000
  return days < 0 ? 'expired' : days <= 90 ? 'soon' : 'valid'
}

const tones = { valid: 'bg-green-50 text-green-700', soon: 'bg-amber-50 text-amber-800', expired: 'bg-red-50 text-red-700' }
const labels = { valid: 'Valid', soon: 'Expiring soon', expired: 'Expired' }

export function CertificationList({ items, emptyText = 'No certifications added', className }: CertificationListProps) {
  const list = items.filter((item) => item.name).sort((a, b) => (b.issueDate?.getTime() ?? 0) - (a.issueDate?.getTime() ?? 0))
  if (!list.length) return <p className={cn('text-sm text-slate-500', className)}>{emptyText}</p>
  const counts = list.reduce<Record<string, number>>((acc, item) => ({ ...acc, [statusOf(item)]: (acc[statusOf(item)] ?? 0) + 1 }), {})

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <p className="flex flex-wrap gap-2 text-xs text-slate-500">
        {(['valid', 'soon', 'expired'] as const).map((key) => (counts[key] ? <span key={key}>{counts[key]} {labels[key].toLowerCase()}</span> : null))}
      </p>
      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200">
        {list.map((item, i) => {
          const status = statusOf(item)
          return (
            <li key={`${item.name}-${i}`} className="flex items-center gap-3 px-3 py-2.5">
              <HiAcademicCap aria-hidden="true" className="size-5 shrink-0 text-amber-600" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
                <p className="truncate text-xs text-slate-500">
                  {[item.issuer, item.issueDate && monthYear.format(item.issueDate), item.noExpiry ? 'No expiry' : item.expiryDate && `until ${monthYear.format(item.expiryDate)}`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <span className={cn('shrink-0 rounded-full px-2 text-[11px] font-medium', tones[status])}>{labels[status]}</span>
              {item.credentialUrl && (
                <a href={item.credentialUrl} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${item.name} (opens in a new tab)`} className="inline-flex size-7 items-center justify-center rounded text-blue-700 hover:bg-blue-50">
                  <HiArrowTopRightOnSquare aria-hidden="true" className="size-4" />
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
