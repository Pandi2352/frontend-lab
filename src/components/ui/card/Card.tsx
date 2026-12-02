/*
  Box for grouped content: optional header (icon, title, description, actions), body, footer.
  Usage:
    <Card title="Skills" description="What you work with" icon={<HiBolt />} actions={<Button size="sm">Edit</Button>}>…</Card>
    <Card selected onClick={pick} variant="filled">Clickable card</Card>
*/
import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type CardProps = {
  title?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** Buttons on the right of the header. */
  actions?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  variant?: 'outline' | 'filled' | 'plain'
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /** Blue border, e.g. a picked option. */
  selected?: boolean
  /** Makes the whole card a button. */
  onClick?: () => void
  /** Heading level for the title. Default 3. */
  headingLevel?: 2 | 3 | 4
  className?: string
}

const paddings = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' }

export function Card({
  title,
  description,
  icon,
  actions,
  footer,
  children,
  variant = 'outline',
  padding = 'md',
  selected = false,
  onClick,
  headingLevel = 3,
  className,
}: CardProps) {
  const titleId = useId()
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4'
  const hasHeader = title != null || description != null || icon != null || actions != null

  const content = (
    <>
      {hasHeader && (
        <div className={cn('flex items-start gap-3', children != null && 'mb-3')}>
          {icon != null && <span className="inline-flex shrink-0">{icon}</span>}
          <div className="min-w-0 flex-1 text-left">
            {title != null && (
              <Heading id={titleId} className="text-sm font-semibold text-slate-900">
                {title}
              </Heading>
            )}
            {description != null && <p className="text-[13px] leading-5 text-slate-500">{description}</p>}
          </div>
          {actions != null && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
        </div>
      )}
      {children}
      {footer != null && <div className="mt-3 border-t border-slate-200 pt-3">{footer}</div>}
    </>
  )

  const classes = cn(
    'block w-full rounded-lg text-left',
    paddings[padding],
    variant === 'outline' && 'border bg-white',
    variant === 'filled' && 'border border-transparent bg-slate-50',
    selected ? 'border-blue-600 bg-blue-50/50' : variant === 'outline' && 'border-slate-200',
    onClick && 'cursor-pointer transition-colors hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
    className,
  )

  return onClick ? (
    <button type="button" onClick={onClick} aria-pressed={selected} className={classes}>
      {content}
    </button>
  ) : (
    <section aria-labelledby={title != null ? titleId : undefined} className={classes}>
      {content}
    </section>
  )
}
