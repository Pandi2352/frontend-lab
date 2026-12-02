/*
  Read-only salary: one amount or a range, in a currency, per period, with type and words.
  Usage:
    <SalaryDisplay amount={1250000} currency="INR" period="year" type="CTC" />      // ₹12,50,000 / year · CTC · 12.5 lakh
    <SalaryDisplay min={1500000} max={2000000} currency="INR" compact negotiable />  // ₹15L – ₹20L / year · Negotiable
*/
import { cn } from '@/lib/cn'

export type SalaryDisplayProps = {
  amount?: number | null
  min?: number | null
  max?: number | null
  currency?: string
  period?: 'hour' | 'month' | 'year'
  /** e.g. "CTC", "Gross", "Net". */
  type?: string
  negotiable?: boolean
  /** Short numbers: ₹12.5L, $125K. */
  compact?: boolean
  /** Lakh / crore words under the amount (INR, not compact). Default true. */
  showWords?: boolean
  emptyText?: string
  className?: string
}

function words(amount: number, currency: string) {
  if (currency !== 'INR') return null
  const short = (n: number) => String(Number(n.toFixed(2)))
  if (amount >= 1e7) return `${short(amount / 1e7)} crore`
  if (amount >= 1e5) return `${short(amount / 1e5)} lakh`
  return null
}

export function SalaryDisplay({ amount, min, max, currency = 'INR', period = 'year', type, negotiable = false, compact = false, showWords = true, emptyText = 'Not given', className }: SalaryDisplayProps) {
  const locale = currency === 'INR' ? 'en-IN' : 'en-US'
  const money = (n: number) => {
    if (compact && currency === 'INR' && n >= 1e5) {
      const symbol = new Intl.NumberFormat(locale, { style: 'currency', currency }).formatToParts(0).find((p) => p.type === 'currency')?.value ?? ''
      return n >= 1e7 ? `${symbol}${Number((n / 1e7).toFixed(2))}Cr` : `${symbol}${Number((n / 1e5).toFixed(2))}L`
    }
    return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0, notation: compact ? 'compact' : 'standard' }).format(n)
  }

  const isRange = min != null || max != null
  if (amount == null && !isRange) return <span className={cn('text-slate-500', className)}>{emptyText}</span>

  const main = isRange ? `${min != null ? money(min) : '…'} – ${max != null ? money(max) : '…'}` : money(amount as number)
  const word = !compact && showWords && !isRange && amount != null ? words(amount, currency) : null

  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-1.5 tabular-nums', className)}>
      <span className="font-medium text-slate-900">{main}</span>
      <span className="text-slate-500">/ {period}</span>
      {type && <span className="rounded bg-slate-100 px-1 text-[11px] font-semibold text-slate-600 uppercase">{type}</span>}
      {negotiable && <span className="rounded bg-green-50 px-1 text-[11px] font-semibold text-green-700">Negotiable</span>}
      {word && <span className="text-xs text-slate-500">({word})</span>}
    </span>
  )
}
