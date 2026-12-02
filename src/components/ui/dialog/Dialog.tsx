/*
  Modal dialog on the native <dialog> element (showModal): the browser traps focus, makes the page
  behind it inert, puts it on the top layer (no z-index fights) and returns focus to the opener.
  Usage:
    <Dialog open={open} onOpenChange={setOpen} title="Edit profile" description="Changes are saved for everyone."
      footer={<><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button type="submit" form="profile">Save</Button></>}>
      <form id="profile">…</form>
    </Dialog>
    // Ask before closing a form with unsaved changes:
    <Dialog … onBeforeClose={() => !dirty || confirm('Discard changes?')} />
    // A decision the user must make (no Escape / outside click):
    <Dialog … role="alertdialog" dismissible={false} />
  - Sizes sm / md / lg / xl / full; full screen on phones by default.
  - Closes on Escape, outside click (not when a drag started inside), the X button; each can be turned off.
  - Header and footer stay put, the body scrolls (or the whole dialog scrolls with scroll="outside").
  - Fade / scale in and out (only when motion is allowed); page behind doesn't scroll.
  - Dialogs can open on top of dialogs (native stacking).
*/
import { useEffect, useId, useRef, type ReactNode } from 'react'
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'
import { useScrollLock } from '@/hooks'

export type DialogSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export type DialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: ReactNode
  description?: ReactNode
  /** Visually hide the title (still the accessible name). */
  hideTitle?: boolean
  children?: ReactNode
  /** Action buttons, shown at the bottom (right-aligned, stacked full width on phones). */
  footer?: ReactNode
  size?: DialogSize
  /** Full screen below the sm breakpoint. Default true. */
  fullScreenOnMobile?: boolean
  /** false = Escape, outside click and X can't close it (the footer must). */
  dismissible?: boolean
  closeOnEscape?: boolean
  closeOnOutsideClick?: boolean
  showCloseButton?: boolean
  /** Return false (or a promise of false) to keep it open, e.g. unsaved changes. */
  onBeforeClose?: () => boolean | Promise<boolean>
  /** alertdialog for confirmations that interrupt the user. */
  role?: 'dialog' | 'alertdialog'
  /** CSS selector of the element to focus first; "dialog" focuses the dialog itself. Default: first focusable. */
  initialFocus?: string
  /** inside = body scrolls, header / footer stay; outside = the whole dialog scrolls. */
  scroll?: 'inside' | 'outside'
  className?: string
  bodyClassName?: string
}

const sizes: Record<DialogSize, string> = {
  sm: 'sm:max-w-sm',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  full: 'sm:max-w-[calc(100vw-2rem)] sm:h-[calc(100dvh-2rem)]',
}

export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  hideTitle = false,
  children,
  footer,
  size = 'md',
  fullScreenOnMobile = true,
  dismissible = true,
  closeOnEscape = true,
  closeOnOutsideClick = true,
  showCloseButton = true,
  onBeforeClose,
  role = 'dialog',
  initialFocus,
  scroll = 'inside',
  className,
  bodyClassName,
}: DialogProps) {
  const id = useId()
  const ref = useRef<HTMLDialogElement>(null)
  const pressStartedOnBackdrop = useRef(false)
  useScrollLock(open)

  // Open / close the native dialog from the prop.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      if (initialFocus === 'dialog') dialog.focus()
      else if (initialFocus) dialog.querySelector<HTMLElement>(initialFocus)?.focus()
    } else if (!open && dialog.open) dialog.close()
  }, [open, initialFocus])

  const requestClose = async () => {
    if (onBeforeClose && !(await onBeforeClose())) return
    onOpenChange(false)
  }

  const canEscape = dismissible && closeOnEscape
  const canOutside = dismissible && closeOnOutsideClick

  return (
    <dialog
      ref={ref}
      role={role === 'alertdialog' ? 'alertdialog' : undefined}
      aria-labelledby={`${id}-title`}
      aria-describedby={description != null ? `${id}-desc` : undefined}
      tabIndex={-1}
      // Escape: we decide (onBeforeClose / dismissible) instead of the browser closing it.
      onCancel={(e) => {
        e.preventDefault()
        if (canEscape) void requestClose()
      }}
      // Closed another way (e.g. <form method="dialog">): keep the prop in sync.
      onClose={() => open && onOpenChange(false)}
      // Outside click = click on the backdrop; ignore drags that started inside (text selection).
      onPointerDown={(e) => (pressStartedOnBackdrop.current = e.target === e.currentTarget)}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressStartedOnBackdrop.current && canOutside) void requestClose()
      }}
      className={cn(
        'm-auto w-full max-w-[calc(100vw-2rem)] overflow-visible rounded-xl border border-slate-200 bg-white p-0 text-slate-700 outline-none',
        'backdrop:bg-slate-900/50',
        // Enter / exit animation (native top layer + @starting-style), off for reduced motion.
        'opacity-0 transition-[opacity,scale,overlay,display] transition-discrete duration-200 ease-out open:opacity-100 starting:open:opacity-0 motion-safe:scale-95 motion-safe:open:scale-100 motion-safe:starting:open:scale-95 motion-reduce:transition-none',
        sizes[size],
        fullScreenOnMobile && 'max-sm:h-dvh max-sm:max-h-none max-sm:max-w-none max-sm:rounded-none max-sm:border-0',
        className,
      )}
    >
      <div
        className={cn(
          'flex w-full flex-col',
          scroll === 'inside' ? 'max-h-[calc(100dvh-2rem)]' : '',
          fullScreenOnMobile && 'max-sm:h-dvh max-sm:max-h-none',
          size === 'full' && 'sm:h-full',
        )}
      >
        <header className="flex items-start gap-3 border-b border-slate-200 px-5 py-4">
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-title`} className={cn('text-lg font-semibold text-slate-900', hideTitle && 'sr-only')}>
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

        <div className={cn('min-h-0 flex-1 px-5 py-4', scroll === 'inside' && cn('overflow-y-auto overscroll-contain', scrollbarThin), bodyClassName)}>{children}</div>

        {footer != null && (
          <footer className="flex flex-col-reverse gap-2 border-t border-slate-200 px-5 py-3 sm:flex-row sm:justify-end [&>*]:max-sm:w-full">{footer}</footer>
        )}
      </div>
    </dialog>
  )
}
