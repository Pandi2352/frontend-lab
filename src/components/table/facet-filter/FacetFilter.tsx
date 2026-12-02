/*
  Multi-select filter in a popover, with result counts per option.
  Usage:
    <FacetFilter label="Department" options={departments.map((d) => ({ value: d, label: d }))}
      counts={data?.facets.departments} selected={query.departments} onChange={(v) => setQuery({ departments: v, page: 1 })} />
  - Button shows the count of picked options; options show how many rows match.
  - Search inside the list when there are many options (> 7).
  - Options with 0 results are dimmed but can still be picked (they may match after other filters change).
  - Clear inside the popover.
*/
import { useState } from 'react'
import { HiChevronDown, HiFunnel } from 'react-icons/hi2'
import { Popover } from '@/components/ui/popover'
import { cn } from '@/lib/cn'

export type FacetOption = { value: string; label: string }

export type FacetFilterProps = {
  label: string
  options: FacetOption[]
  selected: string[]
  onChange: (selected: string[]) => void
  counts?: Record<string, number>
  disabled?: boolean
}

export function FacetFilter({ label, options, selected, onChange, counts, disabled }: FacetFilterProps) {
  const [search, setSearch] = useState('')
  const shown = options.filter((o) => o.label.toLowerCase().includes(search.trim().toLowerCase()))
  const toggle = (value: string) => onChange(selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value])

  return (
    <Popover
      triggerLabel={
        <>
          <HiFunnel aria-hidden="true" className="size-4 text-slate-500" />
          {label}
          {selected.length > 0 && (
            <span className="rounded-full bg-blue-600 px-1.5 text-[11px] leading-4.5 font-semibold text-white tabular-nums">
              {selected.length}
              <span className="sr-only"> selected</span>
            </span>
          )}
          <HiChevronDown aria-hidden="true" className="size-4 text-slate-400" />
        </>
      }
      title={`Filter by ${label.toLowerCase()}`}
      width="sm"
      disabled={disabled}
      onOpenChange={(open) => !open && setSearch('')}
    >
      {options.length > 7 && (
        <input
          type="search"
          aria-label={`Search ${label.toLowerCase()}`}
          placeholder={`Search ${label.toLowerCase()}…`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-2 h-8 w-full rounded-md border border-slate-300 px-2 text-sm outline-none focus:border-blue-600"
        />
      )}
      <fieldset>
        <legend className="sr-only">{label}</legend>
        <ul className="max-h-64 space-y-0.5 overflow-y-auto">
          {shown.map((option) => {
            const count = counts?.[option.value] ?? 0
            return (
              <li key={option.value}>
                <label className={cn('flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-slate-50', counts && count === 0 && !selected.includes(option.value) && 'opacity-50')}>
                  <input type="checkbox" checked={selected.includes(option.value)} onChange={() => toggle(option.value)} className="size-4 cursor-pointer accent-blue-600" />
                  <span className="flex-1 text-sm text-slate-800">{option.label}</span>
                  {counts && <span className="text-xs text-slate-500 tabular-nums">{count}</span>}
                </label>
              </li>
            )
          })}
          {shown.length === 0 && <li className="px-2 py-3 text-center text-sm text-slate-500">No matches</li>}
        </ul>
      </fieldset>
      {selected.length > 0 && (
        <button type="button" onClick={() => onChange([])} className="mt-2 w-full cursor-pointer rounded-md border border-slate-300 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50">
          Clear {label.toLowerCase()}
        </button>
      )}
    </Popover>
  )
}
