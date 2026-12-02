/*
  Shows skills as tags (optionally grouped by category) or as small cards with level and years.
  Usage:
    <SkillList skills={['React', 'Node.js']} />
    <SkillList skills={details} view="cards" groupByCategory onRemove={(name) => remove(name)} />
*/
import { HiXMark } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type SkillListItem = string | { name: string; category?: string; level?: string | null; years?: number | null }

export type SkillListProps = {
  skills: SkillListItem[]
  view?: 'tags' | 'cards'
  groupByCategory?: boolean
  onRemove?: (name: string) => void
  emptyText?: string
  className?: string
}

const toItem = (s: SkillListItem) => (typeof s === 'string' ? { name: s } : s)
const levels: Record<string, number> = { beginner: 1, intermediate: 2, advanced: 3, expert: 4 }

export function SkillList({ skills, view = 'tags', groupByCategory = false, onRemove, emptyText = 'No skills added', className }: SkillListProps) {
  const items = skills.map(toItem).filter((s) => s.name)
  if (!items.length) return <p className={cn('text-sm text-slate-500', className)}>{emptyText}</p>

  const groups = groupByCategory
    ? Object.entries(
        items.reduce<Record<string, typeof items>>((acc, item) => {
          const key = item.category || 'Other'
          ;(acc[key] ??= []).push(item)
          return acc
        }, {}),
      )
    : [['', items] as const]

  const render = (item: (typeof items)[number]) =>
    view === 'tags' ? (
      <li key={item.name} className="inline-flex h-7 items-center gap-1 rounded-md bg-slate-100 pl-2 text-[13px] font-medium text-slate-800">
        {item.name}
        {item.level && <span className="text-[11px] font-normal text-slate-500">· {item.level}</span>}
        {onRemove ? (
          <button type="button" onClick={() => onRemove(item.name)} aria-label={`Remove ${item.name}`} className="inline-flex size-6 cursor-pointer items-center justify-center rounded opacity-70 hover:bg-black/10 hover:opacity-100">
            <HiXMark aria-hidden="true" className="size-3.5" />
          </button>
        ) : (
          <span className="pr-1" />
        )}
      </li>
    ) : (
      <li key={item.name} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-slate-900">{item.name}</p>
          <p className="flex items-center gap-2 text-xs text-slate-500">
            <span className="inline-flex gap-0.5" aria-label={item.level ? `Level ${levels[item.level] ?? 0} of 4` : 'No level'}>
              {[1, 2, 3, 4].map((n) => (
                <span key={n} className={cn('h-1.5 w-3 rounded-sm', n <= (levels[item.level ?? ''] ?? 0) ? 'bg-blue-600' : 'bg-slate-200')} />
              ))}
            </span>
            {item.level ?? '—'}
            {item.years != null && ` · ${item.years} yrs`}
          </p>
        </div>
        {onRemove && (
          <button type="button" onClick={() => onRemove(item.name)} aria-label={`Remove ${item.name}`} className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700">
            <HiXMark aria-hidden="true" className="size-4" />
          </button>
        )}
      </li>
    )

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {groups.map(([group, list]) => (
        <div key={group || 'all'}>
          {group && <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">{group}</p>}
          <ul className={view === 'tags' ? 'flex flex-wrap gap-1.5' : 'grid gap-2 sm:grid-cols-2'}>{list.map(render)}</ul>
        </div>
      ))}
    </div>
  )
}
