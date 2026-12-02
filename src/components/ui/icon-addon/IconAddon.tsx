/*
  An icon in a small tinted tile. Used as an add-on in cards, options and list rows.
  Usage:
    <IconAddon icon={<HiEnvelope />} />
    <IconAddon icon={<HiPhone />} color="green" variant="solid" shape="circle" size="lg" />
    <IconAddon icon={<HiHeart />} color="red" label="Emergency" />   // label = read by screen readers
*/
import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type IconAddonColor = 'slate' | 'blue' | 'green' | 'amber' | 'red' | 'violet'
export type IconAddonVariant = 'soft' | 'solid' | 'outline'
export type IconAddonSize = 'sm' | 'md' | 'lg'

export type IconAddonProps = {
  icon: ReactNode
  color?: IconAddonColor
  variant?: IconAddonVariant
  size?: IconAddonSize
  shape?: 'square' | 'circle'
  /** Text for screen readers. Without it the icon is decorative (hidden). */
  label?: string
  className?: string
}

const colorStyles: Record<IconAddonColor, Record<IconAddonVariant, string>> = {
  slate: { soft: 'bg-slate-100 text-slate-600', solid: 'bg-slate-700 text-white', outline: 'border border-slate-300 text-slate-600' },
  blue: { soft: 'bg-blue-50 text-blue-700', solid: 'bg-blue-600 text-white', outline: 'border border-blue-300 text-blue-700' },
  green: { soft: 'bg-green-50 text-green-700', solid: 'bg-green-700 text-white', outline: 'border border-green-300 text-green-700' },
  amber: { soft: 'bg-amber-50 text-amber-700', solid: 'bg-amber-500 text-amber-950', outline: 'border border-amber-300 text-amber-700' },
  red: { soft: 'bg-red-50 text-red-700', solid: 'bg-red-600 text-white', outline: 'border border-red-300 text-red-700' },
  violet: { soft: 'bg-violet-50 text-violet-700', solid: 'bg-violet-600 text-white', outline: 'border border-violet-300 text-violet-700' },
}

const sizeStyles: Record<IconAddonSize, string> = {
  sm: "size-7 [&_svg:not([class*='size-'])]:size-4",
  md: "size-9 [&_svg:not([class*='size-'])]:size-5",
  lg: "size-11 [&_svg:not([class*='size-'])]:size-6",
}

export function IconAddon({ icon, color = 'blue', variant = 'soft', size = 'md', shape = 'square', label, className }: IconAddonProps) {
  return (
    <span
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn(
        'inline-flex shrink-0 items-center justify-center',
        shape === 'circle' ? 'rounded-full' : 'rounded-lg',
        sizeStyles[size],
        colorStyles[color][variant],
        className,
      )}
    >
      {icon}
    </span>
  )
}
