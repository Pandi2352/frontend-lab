/*
  Short help text on hover or keyboard focus.
  Usage:
    <Tooltip content="Download the file"><button aria-label="Download">…</button></Tooltip>
    <Tooltip content="PDF, DOC or DOCX up to 5 MB" placement="right" delay={0}>…</Tooltip>
  - Shows after `delay` on hover, at once on focus; Escape hides it.
  - The pointer can move onto the tooltip without it closing (WCAG 1.4.13).
  - The trigger gets aria-describedby, so screen readers read the text too.
  - Only for extra hints: never put the only label or a button inside a tooltip.
*/
import { cloneElement, isValidElement, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactElement, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type TooltipProps = {
  content: ReactNode
  /** One element (button, link, icon wrapper) that can get focus. */
  children: ReactElement<{ 'aria-describedby'?: string }>
  placement?: 'top' | 'bottom' | 'left' | 'right'
  /** ms before showing on hover. */
  delay?: number
  disabled?: boolean
  /** Wider box for longer text. */
  size?: 'sm' | 'md'
  className?: string
}

const positions = {
  top: 'bottom-full left-1/2 -translate-x-1/2 pb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 pt-2',
  left: 'right-full top-1/2 -translate-y-1/2 pr-2',
  right: 'left-full top-1/2 -translate-y-1/2 pl-2',
}

export function Tooltip({ content, children, placement = 'top', delay = 300, disabled = false, size = 'sm', className }: TooltipProps) {
  const id = useId()
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  const show = (wait: number) => {
    if (disabled) return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(true), wait)
  }
  const hide = () => {
    clearTimeout(timer.current)
    setOpen(false)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      hide()
    }
  }

  const describedBy = [isValidElement(children) ? children.props['aria-describedby'] : undefined, !disabled && id].filter(Boolean).join(' ') || undefined
  const trigger = isValidElement(children) ? cloneElement(children, { 'aria-describedby': describedBy }) : children

  return (
    <span
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => show(delay)}
      onMouseLeave={hide}
      onFocus={() => show(0)}
      onBlur={hide}
      onKeyDown={onKeyDown}
    >
      {trigger}
      {/* Always in the DOM so aria-describedby has text; hidden visually when closed. */}
      <span id={id} role="tooltip" className={cn('absolute z-50', positions[placement], !open && 'sr-only')}>
        <span
          className={cn(
            'block rounded-md border border-slate-700 bg-slate-800 px-2 py-1 text-left text-xs leading-5 font-normal text-white',
            size === 'sm' ? 'w-max max-w-56' : 'w-72',
          )}
        >
          {content}
        </span>
      </span>
    </span>
  )
}
