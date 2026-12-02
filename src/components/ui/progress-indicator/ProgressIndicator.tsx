/*
  Progress as a bar or a ring. Color can follow the value (red -> amber -> green).
  Usage:
    <ProgressIndicator value={60} label="Profile strength" showValue />
    <ProgressIndicator value={3} max={5} variant="circle" size="lg" />
    <ProgressIndicator indeterminate label="Uploading" />
*/
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ProgressIndicatorProps = {
  value?: number
  max?: number
  label?: ReactNode
  /** "60%" (or "3 / 5" with showFraction). */
  showValue?: boolean
  showFraction?: boolean
  variant?: 'bar' | 'circle'
  size?: 'sm' | 'md' | 'lg'
  /** Color: fixed, or by value ("auto": under 40% red, under 75% amber, else green). */
  color?: 'blue' | 'green' | 'amber' | 'red' | 'auto'
  /** Unknown progress: moving bar / spinning ring. */
  indeterminate?: boolean
  /** Text after the value, e.g. "Good". */
  hint?: ReactNode
  className?: string
}

const fills = { blue: 'bg-blue-600', green: 'bg-green-600', amber: 'bg-amber-500', red: 'bg-red-600' }
const strokes = { blue: 'text-blue-600', green: 'text-green-600', amber: 'text-amber-500', red: 'text-red-600' }

export function ProgressIndicator({
  value = 0,
  max = 100,
  label,
  showValue = false,
  showFraction = false,
  variant = 'bar',
  size = 'md',
  color = 'blue',
  indeterminate = false,
  hint,
  className,
}: ProgressIndicatorProps) {
  const labelId = useId()
  const percent = Math.round((Math.min(Math.max(value, 0), max) / max) * 100)
  const tone = color === 'auto' ? (percent < 40 ? 'red' : percent < 75 ? 'amber' : 'green') : color
  const valueText = showFraction ? `${value} / ${max}` : `${percent}%`

  const aria = {
    role: 'progressbar',
    'aria-labelledby': label != null ? labelId : undefined,
    'aria-valuemin': 0,
    'aria-valuemax': max,
    'aria-valuenow': indeterminate ? undefined : value,
    'aria-valuetext': indeterminate ? 'Loading' : valueText,
  } as const

  if (variant === 'circle') {
    const box = { sm: 'size-10', md: 'size-14', lg: 'size-20' }[size]
    const radius = 16
    const circumference = 2 * Math.PI * radius
    return (
      <div className={cn('inline-flex items-center gap-3', className)}>
        <div {...aria} className={cn('relative', box, indeterminate && 'animate-spin motion-reduce:animate-none')}>
          <svg viewBox="0 0 40 40" className="size-full -rotate-90">
            <circle cx="20" cy="20" r={radius} fill="none" strokeWidth="4" className="stroke-slate-200" />
            <circle
              cx="20"
              cy="20"
              r={radius}
              fill="none"
              strokeWidth="4"
              strokeLinecap="round"
              stroke="currentColor"
              strokeDasharray={circumference}
              strokeDashoffset={indeterminate ? circumference * 0.7 : circumference * (1 - percent / 100)}
              className={cn('transition-[stroke-dashoffset] duration-500', strokes[tone])}
            />
          </svg>
          {showValue && !indeterminate && (
            <span className={cn('absolute inset-0 flex items-center justify-center font-semibold text-slate-800 tabular-nums', size === 'sm' ? 'text-[10px]' : 'text-xs')}>
              {valueText}
            </span>
          )}
        </div>
        {label != null && (
          <div>
            <p id={labelId} className="text-sm font-medium text-slate-800">
              {label}
            </p>
            {hint != null && <p className="text-xs text-slate-500">{hint}</p>}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {(label != null || showValue) && (
        <div className="flex items-baseline justify-between gap-2 text-sm">
          {label != null && (
            <span id={labelId} className="font-medium text-slate-800">
              {label}
            </span>
          )}
          {showValue && !indeterminate && (
            <span className="text-xs text-slate-600 tabular-nums">
              {valueText}
              {hint != null && <span className="ml-1 font-medium">· {hint}</span>}
            </span>
          )}
        </div>
      )}
      <div {...aria} className={cn('relative w-full overflow-hidden rounded-full bg-slate-200', { sm: 'h-1', md: 'h-2', lg: 'h-3' }[size])}>
        <div
          className={cn(
            'h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none',
            fills[tone],
            indeterminate && 'absolute w-1/3 animate-pulse',
          )}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  )
}
