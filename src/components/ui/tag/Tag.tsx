/*
  Small label chip. Can be removed (X) or clicked.
  Usage:
    <Tag>React</Tag>
    <Tag color="green" variant="solid" icon={<HiCheck />}>Verified</Tag>
    <Tag onRemove={() => remove('React')}>React</Tag>
    <Tag onClick={() => edit('React')} title="Click to edit">React</Tag>
*/
import type { ReactNode } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type TagColor = 'slate' | 'blue' | 'green' | 'amber' | 'red' | 'violet' | 'cyan'

export type TagProps = {
  children: ReactNode
  color?: TagColor
  variant?: 'soft' | 'outline' | 'solid'
  size?: 'sm' | 'md'
  icon?: ReactNode
  /** Shows an X that calls this. */
  onRemove?: () => void
  /** Makes the tag a button. */
  onClick?: () => void
  /** Screen reader text of the X. Default "Remove <text>". */
  removeLabel?: string
  title?: string
  disabled?: boolean
  className?: string
}

const colors: Record<TagColor, Record<'soft' | 'outline' | 'solid', string>> = {
  slate: { soft: 'bg-slate-100 text-slate-700', outline: 'border border-slate-300 text-slate-700', solid: 'bg-slate-700 text-white' },
  blue: { soft: 'bg-blue-50 text-blue-700', outline: 'border border-blue-300 text-blue-700', solid: 'bg-blue-600 text-white' },
  green: { soft: 'bg-green-50 text-green-700', outline: 'border border-green-300 text-green-700', solid: 'bg-green-700 text-white' },
  amber: { soft: 'bg-amber-50 text-amber-800', outline: 'border border-amber-300 text-amber-800', solid: 'bg-amber-500 text-amber-950' },
  red: { soft: 'bg-red-50 text-red-700', outline: 'border border-red-300 text-red-700', solid: 'bg-red-600 text-white' },
  violet: { soft: 'bg-violet-50 text-violet-700', outline: 'border border-violet-300 text-violet-700', solid: 'bg-violet-600 text-white' },
  cyan: { soft: 'bg-cyan-50 text-cyan-800', outline: 'border border-cyan-300 text-cyan-800', solid: 'bg-cyan-700 text-white' },
}

export function Tag({ children, color = 'slate', variant = 'soft', size = 'md', icon, onRemove, onClick, removeLabel, title, disabled = false, className }: TagProps) {
  const text = typeof children === 'string' ? children : 'tag'
  const body = (
    <>
      {icon != null && <span aria-hidden="true" className="inline-flex [&_svg]:size-3.5">{icon}</span>}
      <span className="truncate">{children}</span>
    </>
  )
  return (
    <span
      title={title}
      className={cn(
        'inline-flex max-w-full items-center gap-1 rounded-md font-medium',
        size === 'sm' ? 'h-6 px-1.5 text-xs' : 'h-7 px-2 text-[13px]',
        onRemove && 'pr-0.5',
        colors[color][variant],
        disabled && 'opacity-60',
        className,
      )}
    >
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          disabled={disabled}
          className="inline-flex min-w-0 cursor-pointer items-center gap-1 rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          {body}
        </button>
      ) : (
        body
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          aria-label={removeLabel ?? `Remove ${text}`}
          className="inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded opacity-70 hover:bg-black/10 hover:opacity-100 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed"
        >
          <HiXMark aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </span>
  )
}
