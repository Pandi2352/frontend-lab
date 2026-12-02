/*
  Manages known languages: add several at once (multi-select, no duplicates), then a card per language.
  Usage:
    <LanguageList codes={fields.map((f) => f.language)} onAdd={(codes) => codes.forEach((c) => append({ language: c, … }))} max={8}>
      {cards}
    </LanguageList>
*/
import { useState, type ReactNode } from 'react'
import { HiLanguage, HiPlus } from 'react-icons/hi2'
import { LanguageMultiSelect } from '@/components/form/language-multi-select'
import { cn } from '@/lib/cn'

export type LanguageListProps = {
  /** Language codes already in the list (they are hidden from "add"). */
  codes: string[]
  onAdd: (codes: string[]) => void
  label?: ReactNode
  required?: boolean
  description?: ReactNode
  max?: number
  error?: ReactNode
  children?: ReactNode
  className?: string
}

export function LanguageList({ codes, onAdd, label = 'Languages known', required = false, description, max = 10, error, children, className }: LanguageListProps) {
  const [picking, setPicking] = useState<string[]>([])
  const full = codes.length >= max
  const room = max - codes.length

  const add = () => {
    const fresh = picking.filter((code) => !codes.includes(code)).slice(0, room)
    if (fresh.length) onAdd(fresh)
    setPicking([])
  }

  return (
    <section className={cn('flex flex-col gap-3', className)}>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium text-slate-800">
            {label}
            {required && (
              <span aria-hidden="true" className="ml-0.5 text-red-600">
                *
              </span>
            )}
          </h3>
          {description && <p className="text-[13px] text-slate-500">{description}</p>}
        </div>
        <span className="text-xs text-slate-500 tabular-nums">
          {codes.length} of {max}
        </span>
      </div>

      {codes.length === 0 ? (
        <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-slate-300 px-4 py-5 text-center">
          <HiLanguage aria-hidden="true" className="size-6 text-slate-400" />
          <p className="text-sm text-slate-600">No languages yet. Pick them below.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">{children}</div>
      )}

      {error && error !== true && <p className="text-[13px] text-red-600">{error}</p>}

      {!full && (
        <div className="flex flex-wrap items-end gap-2">
          <LanguageMultiSelect
            label="Add languages"
            hideLabel
            placeholder="Pick languages to add"
            value={picking}
            onChange={setPicking}
            options={undefined}
            max={room}
            showActions={false}
            className="min-w-60 flex-1"
          />
          <button
            type="button"
            onClick={add}
            disabled={!picking.length}
            className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md bg-blue-600 px-3 text-sm font-medium text-white hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <HiPlus aria-hidden="true" className="size-4" />
            Add {picking.length > 1 ? `${picking.length} languages` : 'language'}
          </button>
        </div>
      )}
    </section>
  )
}
