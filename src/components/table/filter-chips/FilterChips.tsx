/*
  Active filters as removable chips, plus "Clear all".
  Usage:
    <FilterChips chips={[{ key: 'dept:Design', label: 'Department', value: 'Design', onRemove: … }]} onClearAll={reset} />
  - Hidden when nothing is filtered. Each chip says what it removes ("Remove Department: Design").
*/
import { Tag } from '@/components/ui/tag'
import { cn } from '@/lib/cn'

export type FilterChip = { key: string; label: string; value: string; onRemove: () => void }

export function FilterChips({ chips, onClearAll, className }: { chips: FilterChip[]; onClearAll?: () => void; className?: string }) {
  if (!chips.length) return null
  return (
    <div role="group" aria-label="Active filters" className={cn('flex flex-wrap items-center gap-2', className)}>
      {chips.map((chip) => (
        <Tag key={chip.key} color="blue" size="sm" onRemove={chip.onRemove} removeLabel={`Remove ${chip.label}: ${chip.value}`}>
          <span className="text-blue-600/80">{chip.label}:</span> {chip.value}
        </Tag>
      ))}
      {onClearAll && chips.length > 1 && (
        <button type="button" onClick={onClearAll} className="cursor-pointer text-[13px] font-medium text-slate-600 underline-offset-2 hover:text-slate-900 hover:underline">
          Clear all
        </button>
      )}
    </div>
  )
}
