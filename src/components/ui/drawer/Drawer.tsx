/*
  Panel that slides in from a screen edge: details, filters, quick edit, mobile menus, bottom sheets.
  Built on the native <dialog>: modal (backdrop, focus trap, page inert) or non-modal (page stays usable).
  Usage:
    <Drawer open={open} onOpenChange={setOpen} title="Employee" side="right" size="md" footer={…}>…</Drawer>
    <Drawer open={open} onOpenChange={setOpen} title="Filters" side="bottom" />        // bottom sheet with a grab handle
    <Drawer open={open} onOpenChange={setOpen} title="Help" modal={false} />           // side panel, page still usable
  - Sides: right, left, top, bottom; sizes sm / md / lg / xl / full.
  - Phones: right / left drawers take the full width; side="bottom" is a sheet with a drag handle.
  - Swipe / drag toward the edge to close (handle or header); snaps back if not far enough.
  - Closes on Escape, outside click, X; onBeforeClose can keep it open (unsaved changes); dismissible={false}.
  - Slides in and out (only when motion is allowed); header and footer stay, body scrolls.
*/
import { useEffect, useId, useRef, type PointerEvent, type ReactNode } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'
import { useScrollLock } from '@/hooks'

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom'
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type DrawerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  children?: ReactNode
  footer?: ReactNode
  side?: DrawerSide
  size?: DrawerSize
  /** false = side panel without backdrop; the page stays usable. Default true. */
  modal?: boolean
  dismissible?: boolean
  closeOnEscape?: boolean
  closeOnOutsideClick?: boolean
  showCloseButton?: boolean
  /** Drag toward the edge to close. Default true. */
  swipeToClose?: boolean
  onBeforeClose?: () => boolean | Promise<boolean>
  /** CSS selector of the element to focus first; "dialog" focuses the panel. */
  initialFocus?: string
  className?: string
  bodyClassName?: string
}

// Width for left / right, height for top / bottom.
const sizeClass: Record<'x' | 'y', Record<DrawerSize, string>> = {
  x: { sm: 'sm:max-w-sm', md: 'sm:max-w-md', lg: 'sm:max-w-2xl', xl: 'sm:max-w-4xl', full: 'sm:max-w-none' },
  y: { sm: 'max-h-[35dvh]', md: 'max-h-[55dvh]', lg: 'max-h-[75dvh]', xl: 'max-h-[90dvh]', full: 'max-h-dvh h-dvh' },
}

const sideClass: Record<DrawerSide, string> = {
  right: 'ml-auto mr-0 h-dvh max-h-none w-full rounded-l-xl border-l translate-x-0 starting:open:translate-x-full not-open:translate-x-full',
  left: 'mr-auto ml-0 h-dvh max-h-none w-full rounded-r-xl border-r translate-x-0 starting:open:-translate-x-full not-open:-translate-x-full',
  top: 'mt-0 mb-auto w-full max-w-none rounded-b-2xl border-b translate-y-0 starting:open:-translate-y-full not-open:-translate-y-full',
  bottom: 'mt-auto mb-0 w-full max-w-none rounded-t-2xl border-t translate-y-0 starting:open:translate-y-full not-open:translate-y-full',
}

export function Drawer({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  side = 'right',
  size = 'md',
  modal = true,
  dismissible = true,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  showCloseButton = true,
  swipeToClose = true,
  onBeforeClose,
  initialFocus,
  className,
  bodyClassName,
}: DrawerProps) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  const drag = useRef<{ start: number; delta: number; time: number } | null>(null)
  const horizontal = side === 'left' || side === 'right'
  useScrollLock(open && modal)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      if (modal) dialog.showModal()
      else dialog.show()
      if (initialFocus === 'dialog') dialog.focus()
      else if (initialFocus) dialog.querySelector<HTMLElement>(initialFocus)?.focus()
    } else if (!open && dialog.open) dialog.close()
  }, [open, modal, initialFocus])

  const requestClose = async () => {
    if (onBeforeClose && !(await onBeforeClose())) {
      if (ref.current) ref.current.style.translate = '' // snap back after a swipe
      return
    }
    onOpenChange(false)
  }

  // Swipe toward the edge: move with the finger, close past 30% (or a fast flick), else snap back.
  const sign = side === 'right' || side === 'bottom' ? 1 : -1
  const onDragStart = (event: PointerEvent<HTMLElement>) => {
    if (!swipeToClose || !dismissible || (event.target as HTMLElement).closest('button, a, input')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { start: horizontal ? event.clientX : event.clientY, delta: 0, time: event.timeStamp }
  }
  const onDragMove = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current
    const dialog = ref.current
    if (!state || !dialog) return
    state.delta = Math.max(0, ((horizontal ? event.clientX : event.clientY) - state.start) * sign)
    dialog.style.transition = 'none'
    dialog.style.translate = horizontal ? `${state.delta * sign}px 0` : `0 ${state.delta * sign}px`
  }
  const onDragEnd = (event: PointerEvent<HTMLElement>) => {
    const state = drag.current
    const dialog = ref.current
    drag.current = null
    if (!state || !dialog) return
    dialog.style.transition = ''
    const size = horizontal ? dialog.offsetWidth : dialog.offsetHeight
    const fast = state.delta / Math.max(event.timeStamp - state.time, 1) > 0.6
    if (state.delta > size * 0.3 || (fast && state.delta > 40)) {
      dialog.style.translate = ''
      void requestClose()
    } else dialog.style.translate = ''
  }

  const canEscape = dismissible && closeOnEscape
  const canOutside = dismissible && closeOnOutsideClick && modal

  return (
    <dialog
      ref={ref}
      aria-labelledby={`${id}-title`}
      aria-describedby={description != null ? `${id}-desc` : undefined}
      tabIndex={-1}
      onCancel={(e) => {
        e.preventDefault()
        if (canEscape) void requestClose()
      }}
      // Non-modal dialogs get no cancel event: handle Escape ourselves.
      onKeyDown={(e) => {
        if (!modal && e.key === 'Escape' && canEscape) {
          e.stopPropagation()
          void requestClose()
        }
      }}
      onClose={() => open && onOpenChange(false)}
      onPointerDown={(e) => (pressStartedOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressStartedOnBackdrop.current && canOutside) void requestClose()
      }}
      className={cn(
        'fixed overflow-visible border-slate-200 bg-white p-0 text-slate-700 outline-none',
        modal ? 'backdrop:bg-slate-900/40' : 'z-40',
        'transition-[translate,overlay,display] transition-discrete duration-300 ease-out motion-reduce:transition-none',
        sideClass[side],
        horizontal ? cn('max-w-none', sizeClass.x[size]) : sizeClass.y[size],
        className,
      )}
    >
      <div className={cn('flex flex-col', horizontal ? 'h-full' : cn('max-h-[inherit]', size === 'full' && 'h-full'))}>
        {side === 'bottom' && swipeToClose && dismissible && (
          <div onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd} className="flex cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing">
            <span aria-hidden="true" className="h-1.5 w-10 rounded-full bg-slate-300" />
          </div>
        )}
        <header
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
          className={cn('flex items-start gap-3 border-b border-slate-200 px-5 py-4', swipeToClose && dismissible && 'touch-none select-none')}
        >
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-title`} className="text-lg font-semibold text-slate-900">
              {title}
            </h2>
            {description != null && (
              <p id={`${id}-desc`} className="mt-0.5 text-sm text-slate-600">
                {description}
              </p>
            )}
          </div>
          {showCloseButton && dismissible && (
            <button
              type="button"
              aria-label="Close"
              onClick={() => void requestClose()}
              className="-m-1.5 inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600"
            >
              <HiXMark aria-hidden="true" className="size-5" />
            </button>
          )}
        </header>
        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4', scrollbarThin, bodyClassName)}>{children}</div>
        {footer != null && <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-3 sm:flex-row sm:justify-end [&>*]:max-sm:w-full">{footer}</footer>}
      </div>
    </dialog>
  )
}
