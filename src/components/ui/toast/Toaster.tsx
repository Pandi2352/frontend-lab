/*
  Shows toasts from the toast() store. Mount once (in the app layout).
  <Toaster position="bottom-right" visible={3} />
  - Positions: top / bottom × left / center / right; full width on phones.
  - Auto-hide with a progress bar; pauses on hover, keyboard focus and when the tab is hidden.
  - Errors use role="alert" (read at once), others a polite status region.
  - Alt+T jumps to the notifications; Escape dismisses the focused one; X / swipe sideways dismiss.
  - Shows the newest `visible` toasts; "+N more" expands the stack; "Clear all".
  - Slides in / out (only when motion is allowed).
*/
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { HiCheckCircle, HiExclamationCircle, HiExclamationTriangle, HiInformationCircle, HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { useHotkey } from '@/hooks'
import { toast, useToasts, type ToastItem, type ToastType } from './toast-store'

export type ToasterPosition = 'top-left' | 'top-center' | 'top-right' | 'bottom-left' | 'bottom-center' | 'bottom-right'

const positionClass: Record<ToasterPosition, string> = {
  'top-left': 'top-4 left-4 sm:items-start',
  'top-center': 'top-4 left-1/2 sm:-translate-x-1/2 sm:items-center',
  'top-right': 'top-4 right-4 sm:items-end',
  'bottom-left': 'bottom-4 left-4 sm:items-start',
  'bottom-center': 'bottom-4 left-1/2 sm:-translate-x-1/2 sm:items-center',
  'bottom-right': 'bottom-4 right-4 sm:items-end',
}

const typeStyle: Record<ToastType, { icon: ReactNode; bar: string; accent: string }> = {
  default: { icon: null, bar: 'bg-slate-400', accent: 'border-slate-200' },
  success: { icon: <HiCheckCircle className="size-5 text-green-600" />, bar: 'bg-green-500', accent: 'border-slate-200' },
  error: { icon: <HiExclamationCircle className="size-5 text-red-600" />, bar: 'bg-red-500', accent: 'border-red-200' },
  warning: { icon: <HiExclamationTriangle className="size-5 text-amber-500" />, bar: 'bg-amber-500', accent: 'border-amber-200' },
  info: { icon: <HiInformationCircle className="size-5 text-blue-600" />, bar: 'bg-blue-500', accent: 'border-slate-200' },
  loading: { icon: <span className="block size-5 rounded-full border-2 border-slate-300 border-t-blue-600 motion-safe:animate-spin" />, bar: '', accent: 'border-slate-200' },
}

function ToastCard({ item, paused, fromTop }: { item: ToastItem; paused: boolean; fromTop: boolean }) {
  const barRef = useRef<HTMLDivElement>(null)
  const cardRef = useRef<HTMLLIElement>(null)
  const timer = useRef({ remaining: item.duration, startedAt: 0, version: item.version })
  const swipe = useRef<{ x: number; dx: number } | null>(null)
  const timed = Number.isFinite(item.duration) && !item.leaving

  // Countdown that can pause: keeps the remaining time, restarts on update.
  useEffect(() => {
    const t = timer.current
    if (t.version !== item.version) {
      t.version = item.version
      t.remaining = item.duration
    }
    const bar = barRef.current
    if (!timed) return
    if (paused) {
      if (bar) {
        const width = getComputedStyle(bar).width
        bar.style.transition = 'none'
        bar.style.width = width
      }
      return
    }
    t.startedAt = performance.now()
    if (bar) {
      bar.style.transition = 'none'
      bar.style.width = `${(t.remaining / item.duration) * 100}%`
      void bar.offsetWidth // apply before animating
      bar.style.transition = `width ${t.remaining}ms linear`
      bar.style.width = '0%'
    }
    const id = setTimeout(() => toast.dismiss(item.id), t.remaining)
    return () => {
      clearTimeout(id)
      t.remaining = Math.max(0, t.remaining - (performance.now() - t.startedAt))
    }
  }, [paused, timed, item.id, item.duration, item.version])

  const onPointerDown = (e: PointerEvent<HTMLLIElement>) => {
    if (!item.dismissible || (e.target as HTMLElement).closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    swipe.current = { x: e.clientX, dx: 0 }
  }
  const onPointerMove = (e: PointerEvent<HTMLLIElement>) => {
    if (!swipe.current || !cardRef.current) return
    swipe.current.dx = e.clientX - swipe.current.x
    cardRef.current.style.transition = 'none'
    cardRef.current.style.translate = `${swipe.current.dx}px 0`
    cardRef.current.style.opacity = String(1 - Math.min(Math.abs(swipe.current.dx) / 200, 0.8))
  }
  const onPointerUp = () => {
    const card = cardRef.current
    const dx = swipe.current?.dx ?? 0
    swipe.current = null
    if (!card) return
    card.style.transition = ''
    card.style.translate = ''
    card.style.opacity = ''
    if (Math.abs(dx) > 80) toast.dismiss(item.id)
  }

  const style = typeStyle[item.type]
  return (
    <li
      ref={cardRef}
      tabIndex={0}
      aria-label={`${item.type === 'default' ? '' : `${item.type}: `}${item.title}`}
      onKeyDown={(e) => e.key === 'Escape' && item.dismissible && toast.dismiss(item.id)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={cn(
        'pointer-events-auto relative flex w-full touch-pan-y items-start gap-3 overflow-hidden rounded-xl border bg-white p-3.5 pr-10 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:w-96',
        style.accent,
        'transition-[opacity,translate] duration-200 ease-out motion-reduce:transition-none',
        fromTop ? 'starting:-translate-y-3 starting:opacity-0' : 'starting:translate-y-3 starting:opacity-0',
        item.leaving && 'translate-x-6 opacity-0',
      )}
    >
      {style.icon && (
        <span aria-hidden="true" className="mt-0.5 shrink-0">
          {style.icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium text-slate-900">{item.title}</p>
        {item.description && <p className="mt-0.5 text-[13px] text-slate-600">{item.description}</p>}
        {item.action && (
          <button
            type="button"
            onClick={() => {
              item.action?.onClick()
              toast.dismiss(item.id)
            }}
            className="mt-2 h-7 cursor-pointer rounded-md border border-slate-300 px-2.5 text-[13px] font-medium text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            {item.action.label}
          </button>
        )}
      </div>
      {item.dismissible && (
        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => toast.dismiss(item.id)}
          className="absolute top-2.5 right-2.5 inline-flex size-7 cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <HiXMark aria-hidden="true" className="size-4" />
        </button>
      )}
      {timed && <div ref={barRef} aria-hidden="true" className={cn('absolute bottom-0 left-0 h-0.5', style.bar)} style={{ width: '100%' }} />}
    </li>
  )
}

export function Toaster({ position = 'bottom-right', visible = 3 }: { position?: ToasterPosition; visible?: number }) {
  const all = useToasts()
  const regionRef = useRef<HTMLElement>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [hidden, setHidden] = useState(false)
  const fromTop = position.startsWith('top')

  // Pause while the tab is in the background (the user can't see the toast).
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  useHotkey('alt+t', () => regionRef.current?.querySelector<HTMLElement>('li')?.focus(), { allowInInputs: true })

  const shownCount = expanded ? all.length : visible
  const shown = all.slice(-shownCount)
  const hiddenCount = all.length - shown.length
  const ordered = fromTop ? [...shown].reverse() : shown // newest next to the screen edge
  const latest = all.at(-1)
  const latestText = latest && !latest.leaving ? `${latest.title}${latest.description ? `. ${latest.description}` : ''}` : ''
  if (!all.length && expanded) setExpanded(false)

  return (
    <>
      {/* Live regions always in the DOM so new messages are announced. */}
      <div className="sr-only" role="status" aria-live="polite">
        {latest?.type !== 'error' ? latestText : ''}
      </div>
      <div className="sr-only" role="alert">
        {latest?.type === 'error' ? latestText : ''}
      </div>

      <section
        ref={regionRef}
        aria-label="Notifications (Alt+T)"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node | null) && setFocused(false)}
        className={cn('pointer-events-none fixed z-[60] flex flex-col gap-2 max-sm:inset-x-3', positionClass[position], fromTop ? 'max-sm:top-3' : 'max-sm:bottom-3')}
      >
        {all.length > 1 && (hiddenCount > 0 || expanded) && (
          <div className={cn('pointer-events-auto flex gap-2 text-xs', fromTop ? 'order-last' : 'order-first')}>
            <button type="button" onClick={() => setExpanded(!expanded)} className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50">
              {expanded ? 'Show less' : `+${hiddenCount} more`}
            </button>
            <button type="button" onClick={() => toast.dismiss()} className="cursor-pointer rounded-md border border-slate-200 bg-white px-2 py-1 font-medium text-slate-700 hover:bg-slate-50">
              Clear all
            </button>
          </div>
        )}
        <ol className="flex flex-col gap-2">
          {ordered.map((item) => (
            <ToastCard key={item.id} item={item} paused={hovered || focused || hidden} fromTop={fromTop} />
          ))}
        </ol>
      </section>
    </>
  )
}
