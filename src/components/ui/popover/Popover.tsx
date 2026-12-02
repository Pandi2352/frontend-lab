/*
  A small panel that opens from a button (filters, details, a mini form).
  Usage:
    <Popover triggerLabel="File details" title="File details">…</Popover>
    <Popover triggerIcon={<HiInformationCircle />} triggerAriaLabel="About file rules" placement="bottom-end">…</Popover>
    // Controlled
    <Popover open={open} onOpenChange={setOpen} triggerLabel="Filter">…</Popover>
  - Click, Enter or Space toggles; Escape and clicking outside close it and return focus to the button.
  - Focus moves into the panel when it opens (first focusable, or the panel itself).
  - role="dialog" labelled by the title (or trigger).
*/
import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type PopoverProps = {
  children: ReactNode
  /** Trigger button text. */
  triggerLabel?: ReactNode
  triggerIcon?: ReactNode
  /** Needed when the trigger is icon only. */
  triggerAriaLabel?: string
  triggerVariant?: 'outline' | 'ghost' | 'link'
  /** Heading inside the panel (also its accessible name). */
  title?: ReactNode
  placement?: 'bottom-start' | 'bottom-end' | 'top-start' | 'top-end'
  width?: 'sm' | 'md' | 'lg'
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Close button in the corner. Default true when there is a title. */
  showClose?: boolean
  disabled?: boolean
  className?: string
}

const placements = {
  'bottom-start': 'top-full left-0 mt-2',
  'bottom-end': 'top-full right-0 mt-2',
  'top-start': 'bottom-full left-0 mb-2',
  'top-end': 'bottom-full right-0 mb-2',
}
const widths = { sm: 'w-56', md: 'w-72', lg: 'w-96' }
const triggerStyles = {
  outline: 'h-9 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50',
  ghost: 'h-9 rounded-md px-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100',
  link: 'text-sm font-medium text-blue-700 underline-offset-2 hover:underline',
}

export function Popover({
  children,
  triggerLabel,
  triggerIcon,
  triggerAriaLabel,
  triggerVariant = 'outline',
  title,
  placement = 'bottom-start',
  width = 'md',
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  showClose,
  disabled = false,
  className,
}: PopoverProps) {
  const id = useId()
  const [innerOpen, setInnerOpen] = useState(defaultOpen)
  const open = openProp ?? innerOpen
  const rootRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const setOpen = (next: boolean, returnFocus = false) => {
    if (openProp === undefined) setInnerOpen(next)
    onOpenChange?.(next)
    if (!next && returnFocus) triggerRef.current?.focus()
  }

  // Focus into the panel on open.
  useEffect(() => {
    if (!open) return
    const panel = panelRef.current
    const first = panel?.querySelector<HTMLElement>('input, select, textarea, button:not([data-close]), a[href], [tabindex]:not([tabindex="-1"])')
    ;(first ?? panel)?.focus()
  }, [open])

  // Click outside closes.
  useEffect(() => {
    if (!open) return
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        if (openProp === undefined) setInnerOpen(false)
        onOpenChange?.(false)
      }
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open, openProp, onOpenChange])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      event.stopPropagation()
      setOpen(false, true)
    }
  }

  const close = showClose ?? title != null

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} className={cn('relative inline-block', className)}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? `${id}-panel` : undefined}
        aria-label={triggerAriaLabel}
        onClick={() => setOpen(!open)}
        className={cn(
          'inline-flex cursor-pointer items-center gap-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50',
          triggerStyles[triggerVariant],
          triggerIcon != null && triggerLabel == null && 'w-9 justify-center px-0',
        )}
      >
        {triggerIcon != null && (
          <span aria-hidden="true" className="inline-flex text-slate-500 [&>svg]:size-4">
            {triggerIcon}
          </span>
        )}
        {triggerLabel}
      </button>

      {open && (
        <div
          ref={panelRef}
          id={`${id}-panel`}
          role="dialog"
          tabIndex={-1}
          aria-labelledby={title != null ? `${id}-title` : undefined}
          aria-label={title == null ? (triggerAriaLabel ?? (typeof triggerLabel === 'string' ? triggerLabel : undefined)) : undefined}
          className={cn('absolute z-40 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none', placements[placement], widths[width])}
        >
          {(title != null || close) && (
            <div className="mb-2 flex items-start justify-between gap-2">
              {title != null && (
                <h3 id={`${id}-title`} className="font-semibold text-slate-900">
                  {title}
                </h3>
              )}
              {close && (
                <button
                  type="button"
                  data-close
                  aria-label="Close"
                  onClick={() => setOpen(false, true)}
                  className="-m-1 ml-auto inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
                >
                  <HiXMark aria-hidden="true" className="size-4" />
                </button>
              )}
            </div>
          )}
          {children}
        </div>
      )}
    </div>
  )
}
