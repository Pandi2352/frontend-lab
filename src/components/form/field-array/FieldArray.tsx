/*
  Generic list of repeated items: you render each item; it adds the add / remove / move buttons,
  min / max, numbering and the empty state.
  Usage (with React Hook Form useFieldArray):
    <FieldArray items={fields} min={1} max={5} onAdd={() => append(empty)} onRemove={remove} onMove={move}
      renderItem={(item, index) => <Input {...register(`links.${index}.url`)} />} />
*/
import type { ReactNode } from 'react'
import { HiArrowDown, HiArrowUp, HiPlus, HiTrash } from 'react-icons/hi2'
import { cn } from '@/lib/cn'

export type FieldArrayProps<T> = {
  items: T[]
  renderItem: (item: T, index: number) => ReactNode
  /** Key for each item (React Hook Form gives `id`). Default: item.id or the index. */
  getKey?: (item: T, index: number) => string | number
  onAdd: () => void
  onRemove: (index: number) => void
  /** Move an item: shows up / down buttons. */
  onMove?: (from: number, to: number) => void
  min?: number
  max?: number
  addLabel?: string
  /** Name of one item for buttons and screen readers, e.g. "link". */
  itemName?: string
  emptyText?: ReactNode
  error?: ReactNode
  disabled?: boolean
  className?: string
}

const iconButton =
  'inline-flex size-7 cursor-pointer items-center justify-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent'

export function FieldArray<T>({
  items,
  renderItem,
  getKey = (item, index) => (item as { id?: string }).id ?? index,
  onAdd,
  onRemove,
  onMove,
  min = 0,
  max,
  addLabel,
  itemName = 'item',
  emptyText = 'Nothing added yet.',
  error,
  disabled = false,
  className,
}: FieldArrayProps<T>) {
  const full = max != null && items.length >= max
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {items.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 px-4 py-5 text-center text-sm text-slate-500">{emptyText}</p>
      ) : (
        <ol className="flex flex-col gap-3">
          {items.map((item, index) => (
            <li key={getKey(item, index)} className="flex items-start gap-2 rounded-lg border border-slate-200 p-3">
              <span aria-hidden="true" className="mt-2 w-5 shrink-0 text-center text-xs font-semibold text-slate-400 tabular-nums">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">{renderItem(item, index)}</div>
              <div className="flex shrink-0 flex-col items-center gap-0.5 pt-1">
                {onMove && (
                  <>
                    <button type="button" className={iconButton} disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move ${itemName} ${index + 1} up`}>
                      <HiArrowUp aria-hidden="true" className="size-4" />
                    </button>
                    <button type="button" className={iconButton} disabled={disabled || index === items.length - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move ${itemName} ${index + 1} down`}>
                      <HiArrowDown aria-hidden="true" className="size-4" />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className={cn(iconButton, 'hover:bg-red-50 hover:text-red-700')}
                  disabled={disabled || items.length <= min}
                  title={items.length <= min ? `At least ${min} needed` : undefined}
                  onClick={() => onRemove(index)}
                  aria-label={`Remove ${itemName} ${index + 1}`}
                >
                  <HiTrash aria-hidden="true" className="size-4" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
      {error && error !== true && <p className="text-[13px] text-red-600">{error}</p>}
      <button
        type="button"
        onClick={onAdd}
        disabled={disabled || full}
        className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium text-blue-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:text-slate-400 disabled:hover:bg-transparent"
      >
        <HiPlus aria-hidden="true" className="size-4" />
        {full ? `Maximum of ${max}` : (addLabel ?? `Add ${itemName}`)}
      </button>
    </div>
  )
}
