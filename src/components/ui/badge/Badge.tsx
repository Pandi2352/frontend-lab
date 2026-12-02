/*
  Small status / count badge.
  Usage:
    <Badge>New</Badge>
    <Badge color="green" variant="solid">Active</Badge>
    <Badge count={128} max={99} color="red" />        // "99+"
    <Badge dot color="green">Online</Badge>             // dot + text
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type BadgeColor = 'slate' | 'blue' | 'green' | 'amber' | 'red' | 'violet'

export type BadgeProps = {
  children?: ReactNode
  /** Number badge. Hidden at 0 unless showZero. */
  count?: number
  /** Above this, shows "max+". Default 99. */
  max?: number
  showZero?: boolean
  /** Colored dot before the text. */
  dot?: boolean
  color?: BadgeColor
  variant?: 'soft' | 'solid' | 'outline'
  size?: 'sm' | 'md'
  /** Rounded pill (default) or square corners. */
  shape?: 'pill' | 'square'
  className?: string
}

const colors: Record<BadgeColor, Record<'soft' | 'solid' | 'outline', string>> = {
  slate: { soft: 'bg-slate-100 text-slate-700', solid: 'bg-slate-700 text-white', outline: 'border border-slate-300 text-slate-700' },
  blue: { soft: 'bg-blue-100 text-blue-700', solid: 'bg-blue-600 text-white', outline: 'border border-blue-300 text-blue-700' },
  green: { soft: 'bg-green-100 text-green-800', solid: 'bg-green-700 text-white', outline: 'border border-green-300 text-green-700' },
  amber: { soft: 'bg-amber-100 text-amber-800', solid: 'bg-amber-500 text-amber-950', outline: 'border border-amber-300 text-amber-800' },
  red: { soft: 'bg-red-100 text-red-700', solid: 'bg-red-600 text-white', outline: 'border border-red-300 text-red-700' },
  violet: { soft: 'bg-violet-100 text-violet-700', solid: 'bg-violet-600 text-white', outline: 'border border-violet-300 text-violet-700' },
}
const dotColors: Record<BadgeColor, string> = {
  slate: 'bg-slate-500', blue: 'bg-blue-600', green: 'bg-green-600', amber: 'bg-amber-500', red: 'bg-red-600', violet: 'bg-violet-600',
}

export function Badge({ children, count, max = 99, showZero = false, dot = false, color = 'slate', variant = 'soft', size = 'md', shape = 'pill', className }: BadgeProps) {
  if (count != null && count === 0 && !showZero && children == null) return null
  const content = count != null ? (count > max ? `${max}+` : String(count)) : children
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 font-semibold whitespace-nowrap tabular-nums',
        size === 'sm' ? 'h-4.5 px-1.5 text-[10px]' : 'h-5 px-2 text-xs',
        shape === 'pill' ? 'rounded-full' : 'rounded',
        colors[color][variant],
        className,
      )}
    >
      {dot && <span aria-hidden="true" className={cn('size-1.5 rounded-full', variant === 'solid' ? 'bg-white' : dotColors[color])} />}
      {content}
    </span>
  )
}
