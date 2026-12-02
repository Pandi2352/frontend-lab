import type { CertificationSummary } from './CertificationCard'

/** Valid / expiring soon (90 days) / expired. */
export function certificationStatus(summary: CertificationSummary) {
  if (summary.noExpiry) return { label: 'No expiry', tone: 'bg-green-50 text-green-700' }
  if (!summary.expiryDate) return null
  const days = Math.round((summary.expiryDate.getTime() - Date.now()) / 86_400_000)
  if (days < 0) return { label: 'Expired', tone: 'bg-red-50 text-red-700' }
  if (days <= 90) return { label: `Expires in ${days} days`, tone: 'bg-amber-50 text-amber-800' }
  return { label: 'Valid', tone: 'bg-green-50 text-green-700' }
}
