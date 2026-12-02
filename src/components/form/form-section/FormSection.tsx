/*
  A titled part of a form: icon, title, description, error count, can collapse. Fields go inside (grid).
  Usage:
    <FormSection title="Technical skills" description="What you work with" icon={<HiCodeBracket />} errorCount={2}>
      <Input … /><Select … />
    </FormSection>
*/
import { useId, useState, type ReactNode } from 'react'
import { HiChevronDown } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type FormSectionProps = {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** Shows "2 errors" and keeps the section open. */
  errorCount?: number
  /** "Optional" tag next to the title. */
  optional?: boolean
  /** Can be closed. Default false. */
  collapsible?: boolean
  defaultCollapsed?: boolean
  /** Grid columns for the fields. Default 2. */
  columns?: 1 | 2 | 3
  /** Anchor id for links like "#skills". */
  id?: string
  children: ReactNode
  className?: string
}

const columnStyles = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 lg:grid-cols-3' }

export function FormSection({ title, description, icon, errorCount = 0, optional = false, collapsible = false, defaultCollapsed = false, columns = 2, id, children, className }: FormSectionProps) {
  const headingId = useId()
  const bodyId = useId()
  const [collapsedByUser, setCollapsed] = useState(defaultCollapsed)
  const collapsed = collapsible && collapsedByUser && errorCount === 0

  const heading = (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left">
      {icon != null && <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700 [&_svg]:size-4">{icon}</span>}
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-slate-900">{title}</span>
          {optional && <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold tracking-wide text-slate-600 uppercase">Optional</span>}
          {errorCount > 0 && (
            <span className="rounded-full bg-red-100 px-1.5 text-[11px] font-semibold text-red-700">
              {errorCount} {errorCount === 1 ? 'error' : 'errors'}
            </span>
          )}
        </span>
        {description != null && <span className="block text-[13px] leading-5 text-slate-500">{description}</span>}
      </span>
    </span>
  )

  return (
    <section id={id} aria-labelledby={headingId} className={cn('rounded-lg border bg-white', errorCount > 0 ? 'border-red-300' : 'border-slate-200', className)}>
      <h3 id={headingId} className="m-0">
        {collapsible ? (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-controls={bodyId}
            className="flex w-full cursor-pointer items-center gap-3 rounded-lg p-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
          >
            {heading}
            <HiChevronDown aria-hidden="true" className={cn('size-4 shrink-0 text-slate-500 transition-transform', !collapsed && 'rotate-180')} />
          </button>
        ) : (
          <span className="flex items-center gap-3 p-4">{heading}</span>
        )}
      </h3>
      {!collapsed && (
        <div id={bodyId} className={cn('grid gap-4 border-t border-slate-200 p-4', columnStyles[columns])}>
          {children}
        </div>
      )}
    </section>
  )
}
