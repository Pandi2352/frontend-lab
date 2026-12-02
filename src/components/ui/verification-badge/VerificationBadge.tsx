/*
  Shows whether something (email, phone, account) is verified. Can include a "Verify" action.
  Usage:
    <VerificationBadge status="verified" />
    <VerificationBadge status="unverified" onVerify={sendCode} />          // shows a "Verify" button
    <VerificationBadge status="pending" label="Checking…" size="sm" />
    <VerificationBadge status="verified" iconOnly />                       // just the tick (with a label for screen readers)
*/
import { useState } from 'react'
import { HiCheckBadge, HiClock, HiExclamationCircle, HiXCircle } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type VerificationStatus = 'verified' | 'unverified' | 'pending' | 'failed'

export type VerificationBadgeProps = {
  status: VerificationStatus
  /** Text instead of the default ("Verified", "Not verified" …). */
  label?: string
  /** Only the icon (the text stays for screen readers). */
  iconOnly?: boolean
  size?: 'sm' | 'md'
  /** Adds a "Verify" button when not verified. Return a Promise to show loading. */
  onVerify?: () => void | Promise<unknown>
  /** Text of the action button. Default "Verify" ("Try again" after a failure). */
  verifyLabel?: string
  className?: string
}

const statusStyles: Record<VerificationStatus, { text: string; badge: string; icon: typeof HiCheckBadge }> = {
  verified: { text: 'Verified', badge: 'border-green-200 bg-green-50 text-green-700', icon: HiCheckBadge },
  unverified: { text: 'Not verified', badge: 'border-slate-200 bg-slate-50 text-slate-600', icon: HiExclamationCircle },
  pending: { text: 'Verifying…', badge: 'border-amber-200 bg-amber-50 text-amber-800', icon: HiClock },
  failed: { text: 'Verification failed', badge: 'border-red-200 bg-red-50 text-red-700', icon: HiXCircle },
}

const sizeStyles = {
  sm: { badge: 'h-5 gap-1 px-1.5 text-[11px]', icon: 'size-3.5', iconOnly: 'size-4' },
  md: { badge: 'h-6 gap-1 px-2 text-xs', icon: 'size-4', iconOnly: 'size-5' },
}

export function VerificationBadge({
  status,
  label,
  iconOnly = false,
  size = 'md',
  onVerify,
  verifyLabel,
  className,
}: VerificationBadgeProps) {
  const [busy, setBusy] = useState(false)
  const style = statusStyles[status]
  const sizes = sizeStyles[size]
  const Icon = style.icon
  const text = label ?? style.text
  const loading = busy || status === 'pending'
  const canVerify = onVerify && (status === 'unverified' || status === 'failed')

  const verify = async () => {
    if (!onVerify || loading) return
    const result = onVerify()
    if (result instanceof Promise) {
      setBusy(true)
      try {
        await result
      } finally {
        setBusy(false)
      }
    }
  }

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      {iconOnly ? (
        <span role="img" aria-label={text} title={text} className={status === 'verified' ? 'text-green-600' : status === 'failed' ? 'text-red-600' : 'text-slate-400'}>
          <Icon aria-hidden="true" className={sizes.iconOnly} />
        </span>
      ) : (
        <span role="status" className={cn('inline-flex items-center rounded-full border font-medium whitespace-nowrap', sizes.badge, style.badge)}>
          {status === 'pending' ? <Spinner className={sizes.icon} /> : <Icon aria-hidden="true" className={sizes.icon} />}
          {text}
        </span>
      )}

      {canVerify && (
        <button
          type="button"
          onClick={verify}
          disabled={loading}
          aria-busy={loading || undefined}
          className="inline-flex cursor-pointer items-center gap-1 rounded text-xs font-medium text-blue-700 underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-wait disabled:no-underline disabled:opacity-70"
        >
          {busy && <Spinner className="size-3" />}
          {busy ? 'Sending…' : (verifyLabel ?? (status === 'failed' ? 'Try again' : 'Verify'))}
        </button>
      )}
    </span>
  )
}
