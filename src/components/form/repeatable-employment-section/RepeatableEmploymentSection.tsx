/*
  A section that holds a list of repeated cards (previous jobs, projects …) with an add button,
  a counter, min / max and an empty state. You render the cards as children.
  Usage:
    <RepeatableEmploymentSection title="Previous jobs" count={fields.length} max={3} onAdd={() => append(empty)}>
      {fields.map((field, i) => <EmploymentCard key={field.id} …>…</EmploymentCard>)}
    </RepeatableEmploymentSection>
*/
import type { ReactNode } from 'react'
import { HiBriefcase } from 'react-icons/hi2'
import { AddExperienceButton } from '@/components/form/add-experience-button'
import { cn } from '@/lib/cn'

export type RepeatableEmploymentSectionProps = {
  title: ReactNode
  description?: ReactNode
  /** How many cards there are. */
  count: number
  min?: number
  max?: number
  onAdd: () => void
  addLabel?: string
  /** Shown when there are no cards. */
  emptyText?: ReactNode
  /** Error for the whole list (e.g. "Add at least one job"). */
  error?: ReactNode
  disabled?: boolean
  children?: ReactNode
  className?: string
}

export function RepeatableEmploymentSection({
  title,
  description,
  count,
  min = 0,
  max,
  onAdd,
  addLabel = 'Add another',
  emptyText = 'Nothing added yet.',
  error,
  disabled = false,
  children,
  className,
}: RepeatableEmploymentSectionProps) {
  return (
    <section className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium text-slate-800">
            {title}
            {min > 0 && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
            {min === 0 && <span className="ml-1 font-normal text-slate-500">(optional)</span>}
          </h3>
          {description && <p className="text-[13px] text-slate-500">{description}</p>}
        </div>
        {max != null && (
          <span className="text-xs text-slate-500 tabular-nums">
            {count} of {max}
          </span>
        )}
      </div>

      {count === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-slate-300 px-4 py-6 text-center">
          <HiBriefcase aria-hidden="true" className="size-6 text-slate-400" />
          <p className="text-sm text-slate-600">{emptyText}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">{children}</div>
      )}

      {error && error !== true && <p className="text-[13px] text-red-600">{error}</p>}

      <AddExperienceButton onAdd={onAdd} label={addLabel} count={count} max={max} disabled={disabled} />
    </section>
  )
}
