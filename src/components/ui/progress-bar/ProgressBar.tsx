/*
  Linear progress bar.
  Usage:
    <ProgressBar value={45} label="Uploading resume" showValue />
    <ProgressBar value={3} max={5} valueText={(v, m) => `${v} of ${m} files`} color="green" />
    <ProgressBar indeterminate label="Preparing" />
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ProgressBarColor = 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'auto'

export type ProgressBarProps = {
  value?: number
  max?: number
  /** Text above the bar (also the accessible name). */
  label?: ReactNode
  /** Accessible name when there is no visible label. */
  ariaLabel?: string
  /** Show "45%" (or valueText) at the right of the label. */
  showValue?: boolean
  /** Custom value text, e.g. "3 of 5". Also read by screen readers. */
  valueText?: (value: number, max: number) => string
  /** 'auto' = red under 34%, amber under 67%, green above. */
  color?: ProgressBarColor
  size?: 'sm' | 'md' | 'lg'
  /** Unknown length: a pulsing bar. */
  indeterminate?: boolean
  /** Small text under the bar. */
  helperText?: ReactNode
  className?: string
}

const fill: Record<Exclude<ProgressBarColor, 'auto'>, string> = {
  blue: 'bg-blue-600',
  green: 'bg-green-600',
  amber: 'bg-amber-500',
  red: 'bg-red-600',
  slate: 'bg-slate-600',
}
const heights = { sm: 'h-1.5', md: 'h-2', lg: 'h-3' }

export function ProgressBar({
  value = 0,
  max = 100,
  label,
  ariaLabel,
  showValue = false,
  valueText,
  color = 'blue',
  size = 'md',
  indeterminate = false,
  helperText,
  className,
}: ProgressBarProps) {
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0
  const text = valueText ? valueText(clamped, max) : `${percent}%`
  const tone = color === 'auto' ? (percent < 34 ? 'red' : percent < 67 ? 'amber' : 'green') : color

  return (
    <div className={cn('flex w-full flex-col gap-1.5', className)}>
      {(label != null || (showValue && !indeterminate)) && (
        <div className="flex items-baseline justify-between gap-3 text-sm">
          {label != null && <span className="font-medium text-slate-800">{label}</span>}
          {showValue && !indeterminate && <span className="ml-auto text-[13px] text-slate-600 tabular-nums">{text}</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-label={typeof label === 'string' ? label : ariaLabel}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={indeterminate ? 'Loading' : text}
        aria-busy={indeterminate || undefined}
        className={cn('w-full overflow-hidden rounded-full bg-slate-200', heights[size])}
      >
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-300 ease-out motion-reduce:transition-none',
            fill[tone],
            indeterminate && 'w-full opacity-60 motion-safe:animate-pulse',
          )}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
      {helperText != null && <p className="text-[13px] text-slate-500">{helperText}</p>}
    </div>
  )
}
