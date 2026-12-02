/*
  Message box for a whole section (not for a single field: use FormMessage).
  Usage:
    <Alert tone="warning" title="2 files were not added">Only PDF files up to 5 MB.</Alert>
    <Alert tone="info" onDismiss={() => setShow(false)} actions={<Button size="sm">Retry all</Button>}>…</Alert>
  - error / warning use role="alert" (read at once), info / success use role="status".
*/
import type { ReactNode } from 'react'
import { HiCheckCircle, HiExclamationCircle, HiExclamationTriangle, HiInformationCircle, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type AlertTone = 'info' | 'success' | 'warning' | 'error'

export type AlertProps = {
  tone?: AlertTone
  title?: ReactNode
  children?: ReactNode
  /** Custom icon, or false for none. */
  icon?: ReactNode | false
  /** Buttons / links under the text. */
  actions?: ReactNode
  /** Shows a close (X) button. */
  onDismiss?: () => void
  variant?: 'soft' | 'outline'
  /** Override the live region role. Default: alert for error / warning, status otherwise. */
  live?: 'alert' | 'status' | 'off'
  className?: string
}

const tones: Record<AlertTone, { box: string; outline: string; icon: string; title: string; Icon: typeof HiInformationCircle }> = {
  info: { box: 'border-blue-200 bg-blue-50', outline: 'border-blue-300', icon: 'text-blue-600', title: 'text-blue-900', Icon: HiInformationCircle },
  success: { box: 'border-green-200 bg-green-50', outline: 'border-green-300', icon: 'text-green-600', title: 'text-green-900', Icon: HiCheckCircle },
  warning: { box: 'border-amber-200 bg-amber-50', outline: 'border-amber-300', icon: 'text-amber-600', title: 'text-amber-900', Icon: HiExclamationTriangle },
  error: { box: 'border-red-200 bg-red-50', outline: 'border-red-300', icon: 'text-red-600', title: 'text-red-900', Icon: HiExclamationCircle },
}

export function Alert({ tone = 'info', title, children, icon, actions, onDismiss, variant = 'soft', live, className }: AlertProps) {
  const style = tones[tone]
  const role = live ?? (tone === 'error' || tone === 'warning' ? 'alert' : 'status')
  const Icon = style.Icon

  return (
    <div role={role === 'off' ? undefined : role} className={cn('flex gap-3 rounded-lg border p-3 text-sm', variant === 'soft' ? style.box : cn('bg-white', style.outline), className)}>
      {icon !== false && (
        <span aria-hidden="true" className={cn('mt-0.5 inline-flex shrink-0 [&>svg]:size-5', style.icon)}>
          {icon ?? <Icon />}
        </span>
      )}
      <div className="min-w-0 flex-1">
        {title != null && <p className={cn('font-semibold', style.title)}>{title}</p>}
        {children != null && <div className={cn('text-slate-700', title != null && 'mt-0.5')}>{children}</div>}
        {actions != null && <div className="mt-2.5 flex flex-wrap gap-2">{actions}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="-m-1 inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-black/5 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <HiXMark aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  )
}
