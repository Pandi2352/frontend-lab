/*
  Circular progress (ring).
  Usage:
    <ProgressCircle value={72} label="Profile complete" showValue />
    <ProgressCircle value={2} max={4} size="lg" valueText={(v, m) => `${v}/${m}`} color="green" />
    <ProgressCircle indeterminate size="sm" label="Loading" />
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type ProgressCircleProps = {
  value?: number
  max?: number
  /** Accessible name; shown under the ring when `showLabel`. */
  label: string
  showLabel?: boolean
  /** Text in the middle ("72%" or valueText). */
  showValue?: boolean
  valueText?: (value: number, max: number) => string
  /** Custom center content (icon, number). */
  children?: ReactNode
  color?: 'blue' | 'green' | 'amber' | 'red' | 'slate' | 'auto'
  size?: 'xs' | 'sm' | 'md' | 'lg'
  /** Ring thickness in px (default by size). */
  thickness?: number
  /** Unknown length: a spinning arc. */
  indeterminate?: boolean
  className?: string
}

const sizes = { xs: { px: 20, stroke: 3, text: 'text-[8px]' }, sm: { px: 32, stroke: 3.5, text: 'text-[10px]' }, md: { px: 56, stroke: 5, text: 'text-sm' }, lg: { px: 88, stroke: 7, text: 'text-lg' } }
const strokes = { blue: 'stroke-blue-600', green: 'stroke-green-600', amber: 'stroke-amber-500', red: 'stroke-red-600', slate: 'stroke-slate-600' }

export function ProgressCircle({
  value = 0,
  max = 100,
  label,
  showLabel = false,
  showValue = false,
  valueText,
  children,
  color = 'blue',
  size = 'md',
  thickness,
  indeterminate = false,
  className,
}: ProgressCircleProps) {
  const { px, stroke: defaultStroke, text: textSize } = sizes[size]
  const stroke = thickness ?? defaultStroke
  const radius = (px - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(Math.max(value, 0), max)
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0
  const text = valueText ? valueText(clamped, max) : `${percent}%`
  const tone = color === 'auto' ? (percent < 34 ? 'red' : percent < 67 ? 'amber' : 'green') : color
  const dash = indeterminate ? circumference * 0.25 : (percent / 100) * circumference

  return (
    <div className={cn('inline-flex flex-col items-center gap-1.5', className)}>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={indeterminate ? undefined : 0}
        aria-valuemax={indeterminate ? undefined : max}
        aria-valuenow={indeterminate ? undefined : clamped}
        aria-valuetext={indeterminate ? 'Loading' : text}
        className="relative inline-flex items-center justify-center"
        style={{ width: px, height: px }}
      >
        <svg width={px} height={px} viewBox={`0 0 ${px} ${px}`} aria-hidden="true" className={cn('-rotate-90', indeterminate && 'motion-safe:animate-spin')}>
          <circle cx={px / 2} cy={px / 2} r={radius} fill="none" strokeWidth={stroke} className="stroke-slate-200" />
          <circle
            cx={px / 2}
            cy={px / 2}
            r={radius}
            fill="none"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${circumference}`}
            className={cn(strokes[tone], 'transition-[stroke-dasharray] duration-300 motion-reduce:transition-none')}
          />
        </svg>
        {(children != null || (showValue && !indeterminate)) && (
          <span aria-hidden="true" className={cn('absolute font-semibold text-slate-800 tabular-nums', textSize)}>
            {children ?? text}
          </span>
        )}
      </div>
      {showLabel && <span className="text-[13px] text-slate-600">{label}</span>}
    </div>
  )
}
