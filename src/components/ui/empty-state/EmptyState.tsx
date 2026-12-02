/*
  Shown when a list has nothing yet: icon, title, text and an action.
  Usage:
    <EmptyState icon={<HiAcademicCap />} title="No certifications yet" description="Add one to stand out." action={<Button>Add</Button>} />
*/
import type { ReactNode } from 'react'
import { HiInbox } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type EmptyStateProps = {
  title: ReactNode
  description?: ReactNode
  icon?: ReactNode
  /** Button(s). */
  action?: ReactNode
  size?: 'sm' | 'md'
  /** Dashed box (default) or no border. */
  variant?: 'dashed' | 'plain'
  className?: string
}

export function EmptyState({ title, description, icon = <HiInbox />, action, size = 'md', variant = 'dashed', className }: EmptyStateProps) {
  return (
    <div
      role="status"
      className={cn(
        'flex flex-col items-center gap-2 text-center',
        size === 'sm' ? 'px-4 py-5' : 'px-6 py-8',
        variant === 'dashed' && 'rounded-lg border border-dashed border-slate-300',
        className,
      )}
    >
      <span aria-hidden="true" className={cn('flex items-center justify-center rounded-full bg-slate-100 text-slate-500', size === 'sm' ? 'size-9 [&_svg]:size-5' : 'size-11 [&_svg]:size-6')}>
        {icon}
      </span>
      <p className="text-sm font-medium text-slate-800">{title}</p>
      {description != null && <p className="max-w-sm text-[13px] leading-5 text-slate-500">{description}</p>}
      {action != null && <div className="mt-1 flex flex-wrap justify-center gap-2">{action}</div>}
    </div>
  )
}
