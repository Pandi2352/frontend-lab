/*
  Grey placeholder while content loads.
  Usage:
    <Skeleton variant="text" lines={3} />
    <Skeleton variant="circle" width={40} height={40} />
    <Skeleton variant="rect" height={160} label="Loading preview" />
  - Hidden from screen readers; pass `label` to announce "Loading preview" once (role="status").
  - Pulse only when the user allows motion.
*/
import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

export type SkeletonProps = {
  variant?: 'text' | 'rect' | 'circle'
  /** Number of text lines (the last one is shorter). */
  lines?: number
  width?: number | string
  height?: number | string
  /** Pulse animation. Default true. */
  animate?: boolean
  /** Screen reader text, e.g. "Loading files". */
  label?: string
  className?: string
}

export function Skeleton({ variant = 'rect', lines = 1, width, height, animate = true, label, className }: SkeletonProps) {
  const base = cn('block bg-slate-200', animate && 'motion-safe:animate-pulse')
  const size: CSSProperties = { width, height }

  const shapes =
    variant === 'text' ? (
      <span aria-hidden="true" className={cn('flex flex-col gap-2', className)} style={{ width }}>
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={cn(base, 'h-3 rounded', lines > 1 && i === lines - 1 ? 'w-3/5' : 'w-full')} />
        ))}
      </span>
    ) : (
      <span aria-hidden="true" className={cn(base, variant === 'circle' ? 'rounded-full' : 'rounded-md', !height && 'h-24', !width && 'w-full', className)} style={size} />
    )

  if (!label) return shapes
  return (
    <span role="status" className="block">
      <span className="sr-only">{label}</span>
      {shapes}
    </span>
  )
}
