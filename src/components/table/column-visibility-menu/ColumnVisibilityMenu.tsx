/*
  Show / hide table columns, and reset the layout (visibility + widths).
  Usage:
    <ColumnVisibilityMenu columns={columns.map(({ id, header, hideable }) => ({ id, header, hideable }))}
      hidden={hidden} onHiddenChange={setHidden} onReset={resetLayout} />
  - At least one column always stays visible; columns with hideable: false are locked.
  - Count of hidden columns on the button.
*/
import { HiViewColumns } from 'react-icons/hi2'
import { Popover } from '@/components/ui/popover'

export type VisibilityColumn = { id: string; header: string; hideable?: boolean }

export function ColumnVisibilityMenu({
  columns,
  hidden,
  onHiddenChange,
  onReset,
}: {
  columns: VisibilityColumn[]
  hidden: string[]
  onHiddenChange: (hidden: string[]) => void
  onReset?: () => void
}) {
  const visibleCount = columns.length - hidden.length
  const toggle = (id: string) => onHiddenChange(hidden.includes(id) ? hidden.filter((h) => h !== id) : [...hidden, id])

  return (
    <Popover
      triggerLabel={
        <>
          <HiViewColumns aria-hidden="true" className="size-4 text-slate-500" />
          <span className="hidden sm:inline">Columns</span>
          {hidden.length > 0 && <span className="text-xs text-slate-500">({hidden.length} hidden)</span>}
        </>
      }
      triggerAriaLabel="Columns"
      title="Columns"
      width="sm"
      placement="bottom-end"
    >
      <ul className="space-y-0.5">
        {columns.map((column) => {
          const shown = !hidden.includes(column.id)
          const locked = column.hideable === false || (shown && visibleCount === 1)
          return (
            <li key={column.id}>
              <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 hover:bg-slate-50 has-disabled:cursor-not-allowed has-disabled:opacity-60">
                <input type="checkbox" checked={shown} disabled={locked} onChange={() => toggle(column.id)} className="size-4 cursor-pointer accent-blue-600 disabled:cursor-not-allowed" />
                <span className="text-sm text-slate-800">{column.header}</span>
              </label>
            </li>
          )
        })}
      </ul>
      <div className="mt-2 flex gap-2">
        {hidden.length > 0 && (
          <button type="button" onClick={() => onHiddenChange([])} className="flex-1 cursor-pointer rounded-md border border-slate-300 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50">
            Show all
          </button>
        )}
        {onReset && (
          <button type="button" onClick={onReset} className="flex-1 cursor-pointer rounded-md border border-slate-300 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50">
            Reset layout
          </button>
        )}
      </div>
    </Popover>
  )
}
