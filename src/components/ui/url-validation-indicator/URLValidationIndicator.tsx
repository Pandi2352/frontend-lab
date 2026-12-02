/*
  Icon (and text) for a link's state: valid, warning, invalid, checking.
  Usage:
    <URLValidationIndicator status="valid" />
    <URLValidationIndicator status="invalid" message="Enter a GitHub link" />
    <URLValidationIndicator status="checking" iconOnly />
*/
import { HiCheckCircle, HiExclamationTriangle, HiXCircle } from 'react-icons/hi2'
import { Spinner } from '@/components/ui/spinner'
import { cn } from '@/lib/cn'

export type URLValidationIndicatorProps = {
  status: 'empty' | 'valid' | 'warning' | 'invalid' | 'checking'
  /** Text after the icon (not with iconOnly). Default per status. */
  message?: string
  /** Only the icon; the text stays for screen readers. */
  iconOnly?: boolean
  size?: 'sm' | 'md'
  className?: string
}

const config = {
  valid: { icon: HiCheckCircle, color: 'text-green-600', text: 'Valid link' },
  warning: { icon: HiExclamationTriangle, color: 'text-amber-600', text: 'Link works but is not secure' },
  invalid: { icon: HiXCircle, color: 'text-red-600', text: 'Invalid link' },
}

export function URLValidationIndicator({ status, message, iconOnly = false, size = 'md', className }: URLValidationIndicatorProps) {
  if (status === 'empty') return null
  const iconSize = size === 'sm' ? 'size-4' : 'size-[18px]'
  if (status === 'checking') {
    return (
      <span className={cn('inline-flex items-center gap-1.5 text-[13px] text-slate-500', className)}>
        <Spinner className={iconSize} label={iconOnly ? 'Checking link' : undefined} />
        {!iconOnly && 'Checking…'}
      </span>
    )
  }
  const { icon: Icon, color, text } = config[status]
  return (
    <span role="img" aria-label={message ?? text} title={iconOnly ? (message ?? text) : undefined} className={cn('inline-flex items-center gap-1.5 text-[13px]', color, className)}>
      <Icon aria-hidden="true" className={cn('shrink-0', iconSize)} />
      {!iconOnly && <span>{message ?? text}</span>}
    </span>
  )
}
