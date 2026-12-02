/*
  Card for one known language: name, speaking / reading / writing levels as badges, remove.
  The fields (language + three proficiency selects) go inside.
  Usage:
    <LanguageProficiencyCard language="Tamil" levels={{ speaking: 'native', reading: 'fluent', writing: 'fluent' }} onRemove={…}>…</LanguageProficiencyCard>
*/
import type { ReactNode } from 'react'
import { HiLanguage, HiTrash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type LanguageLevels = { speaking?: string | null; reading?: string | null; writing?: string | null }

export type LanguageProficiencyCardProps = {
  language?: string
  levels?: LanguageLevels
  hasError?: boolean
  duplicate?: boolean
  onRemove?: () => void
  /** Hide the fields and only show the summary. */
  readOnly?: boolean
  children?: ReactNode
  className?: string
}

const tone: Record<string, string> = {
  basic: 'bg-slate-100 text-slate-700',
  conversational: 'bg-sky-50 text-sky-800',
  fluent: 'bg-blue-50 text-blue-800',
  native: 'bg-green-50 text-green-800',
}

export function LanguageProficiencyCard({ language, levels = {}, hasError = false, duplicate = false, onRemove, readOnly = false, children, className }: LanguageProficiencyCardProps) {
  const title = language || 'New language'
  return (
    <section aria-label={title} className={cn('rounded-lg border bg-white', hasError || duplicate ? 'border-red-600' : 'border-slate-300', className)}>
      <header className="flex flex-wrap items-center gap-3 p-3">
        <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-700">
          <HiLanguage className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-slate-900">
            {title}
            {duplicate && <span className="ml-2 text-xs font-medium text-red-600">Already added</span>}
          </p>
          <p className="mt-0.5 flex flex-wrap gap-1">
            {(['speaking', 'reading', 'writing'] as const).map((skill) => (
              <span key={skill} className={cn('rounded px-1.5 text-[11px] font-medium', levels[skill] ? tone[levels[skill] as string] : 'bg-slate-50 text-slate-400')}>
                {skill[0].toUpperCase() + skill.slice(1)}: {levels[skill] ?? '—'}
              </span>
            ))}
          </p>
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Remove ${title}`} className="inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-blue-600">
            <HiTrash aria-hidden="true" className="size-4" />
          </button>
        )}
      </header>
      {!readOnly && children != null && <div className="grid gap-4 border-t border-slate-200 p-3 sm:grid-cols-2 lg:grid-cols-4">{children}</div>}
    </section>
  )
}
