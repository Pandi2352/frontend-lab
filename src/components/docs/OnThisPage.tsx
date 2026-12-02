/*
  "On this page" navigation for long pages.
  - Scroll spy: the section you are reading is highlighted (aria-current="location"); the last one
    when you reach the bottom. Works with any scroll container (the app's <main>), not just the window.
  - Click: smooth scroll (instant with reduced motion), the link becomes active at once, and the URL
    gets #section (shareable) without a page jump.
  - The list keeps the active link in view when it is longer than the screen.
  - Wide screens: sticky column on the right. Smaller screens: a collapsible box at the top (variant="inline").
*/
import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { HiChevronDown } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type TocItem = { id: string; text: string; level: 2 | 3 }

/** Nearest scrolling ancestor (the app's <main>), or the page. */
function scrollParent(element: HTMLElement | null): HTMLElement | null {
  for (let node = element?.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node)
    if ((overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight) return node
  }
  return null
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function OnThisPage({ items, variant = 'sidebar', className }: { items: TocItem[]; variant?: 'sidebar' | 'inline'; className?: string }) {
  const [active, setActive] = useState(items[0]?.id ?? '')
  const listRef = useRef<HTMLUListElement>(null)
  // While a click-scroll runs, ignore the spy so the highlight doesn't flicker through other sections.
  const lockUntil = useRef(0)
  const ids = items.map((i) => i.id).join('|')

  useEffect(() => {
    if (variant === 'inline' || !ids) return
    const headings = ids
      .split('|')
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)
    if (!headings.length) return
    const scroller = scrollParent(headings[0])
    const target: HTMLElement | Window = scroller ?? window
    let frame = 0

    const update = () => {
      frame = 0
      if (performance.now() < lockUntil.current) return
      const top = scroller ? scroller.getBoundingClientRect().top : 0
      const atBottom = scroller ? scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4 : window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
      let current = headings[0].id
      for (const heading of headings) if (heading.getBoundingClientRect().top - top <= 96) current = heading.id
      setActive(atBottom ? headings[headings.length - 1].id : current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    target.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      target.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids, variant])

  // Keep the active link visible inside a long list (without scrolling the page).
  useEffect(() => {
    const list = listRef.current
    const link = list?.querySelector<HTMLElement>(`[data-id="${CSS.escape(active)}"]`)
    if (!list || !link || variant === 'inline') return
    const box = list.parentElement
    if (!box) return
    const linkTop = link.offsetTop - list.offsetTop
    if (linkTop < box.scrollTop + 24 || linkTop > box.scrollTop + box.clientHeight - 48) box.scrollTo({ top: linkTop - box.clientHeight / 3 })
  }, [active, variant])

  const go = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const heading = document.getElementById(id)
    if (!heading) return
    event.preventDefault()
    lockUntil.current = event.timeStamp + 700 // same clock as performance.now()
    setActive(id)
    heading.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
    history.replaceState(history.state, '', `#${id}`)
    heading.focus({ preventScroll: true })
  }

  if (items.length < 2) return null

  const links = (
    <ul ref={listRef} className="relative space-y-0.5 border-l border-slate-200">
      {items.map((item) => {
        const isActive = variant === 'sidebar' && item.id === active
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              data-id={item.id}
              aria-current={isActive ? 'location' : undefined}
              onClick={(e) => go(e, item.id)}
              className={cn(
                '-ml-px block border-l-2 py-1 pr-2 text-[13px] leading-5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600',
                item.level === 3 ? 'pl-6' : 'pl-3',
                isActive ? 'border-blue-600 font-medium text-blue-700' : cn('border-transparent hover:border-slate-400 hover:text-slate-900', item.level === 3 ? 'text-slate-500' : 'text-slate-700'),
              )}
            >
              {item.text.replace(/[`*]/g, '')}
            </a>
          </li>
        )
      })}
    </ul>
  )

  if (variant === 'inline') {
    return (
      <details className={cn('group rounded-xl border border-slate-200', className)}>
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm font-medium text-slate-800 [&::-webkit-details-marker]:hidden">
          On this page
          <HiChevronDown aria-hidden="true" className="size-4 text-slate-500 transition-transform group-open:rotate-180" />
        </summary>
        <div className="px-4 pb-3">{links}</div>
      </details>
    )
  }

  return (
    <nav aria-label="On this page" className={className}>
      <div className={cn('sticky top-0 max-h-[calc(100dvh-3rem)] overflow-y-auto rounded-xl border border-slate-200 p-3', scrollbarThin)}>
        <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">On this page</p>
        {links}
      </div>
    </nav>
  )
}
