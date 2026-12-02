/*
  Card for one skill: header with name, category, level bars and years; the fields go inside.
  Usage:
    <SkillCard skill={{ name: 'React', category: 'Frontend', level: 'advanced', years: 3 }} onRemove={() => remove(i)}>
      <SkillSelector … /><SkillCategorySelect … /><SkillLevelSelector … /><YearsExperienceInput … />
    </SkillCard>
*/
import { useId, useState, type ReactNode } from 'react'
import { HiBolt, HiChevronDown } from 'react-icons/hi2'
import { RemoveSkillButton } from '@/components/form/remove-skill-button'
import { cn } from '@/lib/cn'

export type SkillSummary = { name?: string; category?: string; level?: string | null; years?: number | null }

export type SkillCardProps = {
  skill: SkillSummary
  index?: number
  complete?: boolean
  hasError?: boolean
  /** Duplicate warning shown in the header. */
  duplicate?: boolean
  onRemove?: () => void
  defaultCollapsed?: boolean
  children: ReactNode
  className?: string
}

const levelIndex = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 } as Record<string, number>

export function SkillCard({ skill, index = 0, complete = false, hasError = false, duplicate = false, onRemove, defaultCollapsed = false, children, className }: SkillCardProps) {
  const bodyId = useId()
  const [collapsedByUser, setCollapsed] = useState(defaultCollapsed)
  const collapsed = collapsedByUser && complete && !hasError
  const filled = skill.level ? (levelIndex[skill.level] ?? 0) : 0
  const title = skill.name || `Skill ${index + 1}`

  return (
    <section aria-label={title} className={cn('rounded-lg border bg-white', hasError || duplicate ? 'border-red-600' : 'border-slate-300', className)}>
      <header className="flex flex-wrap items-center gap-3 p-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
          <HiBolt className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-slate-900">
            {title}
            {skill.category && <span className="rounded bg-slate-100 px-1.5 text-[11px] font-medium text-slate-600">{skill.category}</span>}
            {duplicate && <span className="text-xs font-medium text-red-600">Already added</span>}
          </p>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            {/* Mini level bars */}
            <span aria-label={skill.level ? `Level ${filled} of 4` : 'No level'} className="inline-flex gap-0.5">
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={cn('h-1.5 w-3 rounded-sm', n <= filled ? 'bg-blue-600' : 'bg-slate-200')} />
              ))}
            </span>
            {skill.level ? skill.level[0].toUpperCase() + skill.level.slice(1) : 'No level yet'}
            {skill.years != null && ` · ${skill.years} ${skill.years === 1 ? 'year' : 'years'}`}
          </p>
        </div>
        {onRemove && <RemoveSkillButton onRemove={onRemove} itemName={title} />}
        {complete && !hasError && (
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            aria-expanded={!collapsed}
            aria-controls={bodyId}
            aria-label={collapsed ? `Edit ${title}` : `Hide ${title}`}
            className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600"
          >
            <HiChevronDown aria-hidden="true" className={cn('size-4 transition-transform', !collapsed && 'rotate-180')} />
          </button>
        )}
      </header>
      {!collapsed && (
        <div id={bodyId} className="grid gap-4 border-t border-slate-200 p-3 sm:grid-cols-2">
          {children}
        </div>
      )}
    </section>
  )
}
