/*
  A button that stays pressed (on) or not (off). For formatting bars, filters, "Remote" pills …
  Usage:
    <Toggle pressed={bold} onChange={setBold} icon={<HiBold />} aria-label="Bold" />
    <Toggle pressed={remote} onChange={setRemote} icon={<HiHome />}>Remote only</Toggle>
*/
import { useState, type ReactNode, type Ref } from 'react'
import { cn } from '@/lib/cn'

export type ToggleProps = {
  pressed?: boolean
  defaultPressed?: boolean
  onChange?: (pressed: boolean) => void
  icon?: ReactNode
  children?: ReactNode
  variant?: 'outline' | 'soft' | 'ghost'
  size?: 'sm' | 'md'
  disabled?: boolean
  'aria-label'?: string
  title?: string
  ref?: Ref<HTMLButtonElement>
  className?: string
}

const variants = {
  outline: { off: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50', on: 'border border-blue-600 bg-blue-50 text-blue-700' },
  soft: { off: 'bg-slate-100 text-slate-700 hover:bg-slate-200', on: 'bg-blue-600 text-white hover:bg-blue-700' },
  ghost: { off: 'text-slate-600 hover:bg-slate-100', on: 'bg-blue-50 text-blue-700' },
}

export function Toggle({
  pressed,
  defaultPressed = false,
  onChange,
  icon,
  children,
  variant = 'outline',
  size = 'md',
  disabled = false,
  'aria-label': ariaLabel,
  title,
  ref,
  className,
}: ToggleProps) {
  const [inner, setInner] = useState(defaultPressed)
  const on = pressed !== undefined ? pressed : inner
  const iconOnly = children == null

  if (import.meta.env.DEV && iconOnly && !ariaLabel) console.warn('Toggle: icon-only toggles need an aria-label.')

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={on}
      aria-label={ariaLabel}
      title={title ?? ariaLabel}
      disabled={disabled}
      onClick={() => {
        if (pressed === undefined) setInner(!on)
        onChange?.(!on)
      }}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-medium transition-colors [&_svg]:size-4",
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
        size === 'sm' ? (iconOnly ? 'size-7' : 'h-7 px-2.5 text-xs') : iconOnly ? 'size-9' : 'h-9 px-3 text-sm',
        on ? variants[variant].on : variants[variant].off,
        className,
      )}
    >
      {icon != null && <span aria-hidden="true" className="inline-flex">{icon}</span>}
      {children}
    </button>
  )
}
