/*
  Data table for any row type. Data comes from outside (server paging / sorting); the table shows it.
  Usage:
    <DataTable
      caption="Employees"
      columns={columns}                       // DataTableColumn<Employee>[]
      rows={data?.items ?? []}
      getRowId={(e) => e.id}
      loading={isLoading} fetching={isFetching} error={error} onRetry={refetch}
      sort={sort} onSortChange={setSort}
      selectedIds={selected} onSelectedIdsChange={setSelected}
      hiddenColumns={hidden} columnWidths={widths} onColumnResize={(id, w) => …}
      density="comfortable" filtered={hasFilters}
      rowActions={(row) => <RowMenu row={row} />}
    />
  - Sort: click a header (ascending → descending → off); aria-sort on the header.
  - Selection: checkbox per row, header checkbox for the page (dash when some are picked).
  - Resize: drag the header edge, or focus it and use ← / → (Shift = bigger steps).
  - Sticky header, sticky first column and actions column pinned right while scrolling.
  - Row action menus open outside the scroll area (DropdownMenu uses a portal), so they are never cut off.
  - States: skeleton rows (first load), dimmed rows + progress bar (refetch), error with Retry,
    empty (no data at all) vs no results (filters active).
  - Phones (below md): each row is a card (title, subtitle, fields).
*/
import { useId, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { HiArrowDown, HiArrowUp, HiArrowsUpDown, HiExclamationTriangle, HiInboxStack, HiMagnifyingGlass } from 'react-icons/hi2'
import { cn } from '@/lib/cn'
import { scrollbarThin } from '@/lib/styles'

export type SortDirection = 'asc' | 'desc'
export type TableSort = { id: string; direction: SortDirection } | null
export type TableDensity = 'compact' | 'comfortable' | 'spacious'

export type DataTableColumn<Row> = {
  id: string
  header: string
  cell: (row: Row) => ReactNode
  sortable?: boolean
  align?: 'left' | 'right' | 'center'
  /** Starting width in px. */
  width?: number
  minWidth?: number
  /** Can be hidden from the columns menu. Default true. */
  hideable?: boolean
  /** Role on phone cards. Default 'field'. */
  mobile?: 'title' | 'subtitle' | 'field' | 'hidden'
}

export type DataTableProps<Row> = {
  /** Table name for screen readers. */
  caption: string
  columns: DataTableColumn<Row>[]
  rows: Row[]
  getRowId: (row: Row) => string
  /** First load: skeleton rows. */
  loading?: boolean
  /** Refetch with old rows on screen: rows dim + progress bar. */
  fetching?: boolean
  error?: unknown
  onRetry?: () => void
  sort?: TableSort
  onSortChange?: (sort: TableSort) => void
  /** Turns on the checkbox column. */
  selectedIds?: Set<string>
  onSelectedIdsChange?: (ids: Set<string>) => void
  /** Accessible name of a row's checkbox, e.g. the person's name. */
  getRowLabel?: (row: Row) => string
  hiddenColumns?: string[]
  columnWidths?: Record<string, number>
  onColumnResize?: (id: string, width: number) => void
  density?: TableDensity
  /** Filters / search are active (decides "no results" vs "empty"). */
  filtered?: boolean
  emptyState?: ReactNode
  noResultsState?: ReactNode
  /** Last column: actions menu per row. */
  rowActions?: (row: Row) => ReactNode
  /** Skeleton row count. */
  skeletonRows?: number
  /** Max height of the scroll area (sticky header). Default 70vh. */
  maxHeight?: string
  className?: string
}

const densityCell = { compact: 'py-1.5 text-[13px]', comfortable: 'py-2.5 text-sm', spacious: 'py-4 text-sm' }
const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' }
const checkboxClass = 'size-4 cursor-pointer rounded border-slate-300 accent-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600'
const selectWidth = 44
const actionsWidth = 56

export function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowId,
  loading = false,
  fetching = false,
  error,
  onRetry,
  sort = null,
  onSortChange,
  selectedIds,
  onSelectedIdsChange,
  getRowLabel,
  hiddenColumns = [],
  columnWidths = {},
  onColumnResize,
  density = 'comfortable',
  filtered = false,
  emptyState,
  noResultsState,
  rowActions,
  skeletonRows = 8,
  maxHeight = '70vh',
  className,
}: DataTableProps<Row>) {
  const id = useId()
  const resizing = useRef<{ id: string; startX: number; startWidth: number } | null>(null)
  const visible = columns.filter((c) => !hiddenColumns.includes(c.id))
  const selectable = selectedIds !== undefined && onSelectedIdsChange !== undefined
  const widthOf = (c: DataTableColumn<Row>) => Math.max(columnWidths[c.id] ?? c.width ?? 160, c.minWidth ?? 80)
  const totalWidth = visible.reduce((sum, c) => sum + widthOf(c), 0) + (selectable ? selectWidth : 0) + (rowActions ? actionsWidth : 0)

  const pageIds = rows.map(getRowId)
  const selectedOnPage = selectable ? pageIds.filter((rowId) => selectedIds.has(rowId)).length : 0
  const allOnPage = pageIds.length > 0 && selectedOnPage === pageIds.length

  const toggleRow = (rowId: string) => {
    if (!selectable) return
    const next = new Set(selectedIds)
    if (next.has(rowId)) next.delete(rowId)
    else next.add(rowId)
    onSelectedIdsChange(next)
  }
  const togglePage = () => {
    if (!selectable) return
    const next = new Set(selectedIds)
    pageIds.forEach((rowId) => (allOnPage ? next.delete(rowId) : next.add(rowId)))
    onSelectedIdsChange(next)
  }

  const nextSort = (column: DataTableColumn<Row>): TableSort =>
    sort?.id !== column.id ? { id: column.id, direction: 'asc' } : sort.direction === 'asc' ? { id: column.id, direction: 'desc' } : null

  // Resize: drag the header edge (pointer capture keeps the drag even outside the handle).
  const startResize = (event: PointerEvent<HTMLDivElement>, column: DataTableColumn<Row>) => {
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    resizing.current = { id: column.id, startX: event.clientX, startWidth: widthOf(column) }
  }
  const moveResize = (event: PointerEvent<HTMLDivElement>, column: DataTableColumn<Row>) => {
    const drag = resizing.current
    if (!drag || drag.id !== column.id) return
    onColumnResize?.(column.id, Math.max(column.minWidth ?? 80, Math.round(drag.startWidth + event.clientX - drag.startX)))
  }
  const keyResize = (event: KeyboardEvent<HTMLDivElement>, column: DataTableColumn<Row>) => {
    const step = event.shiftKey ? 48 : 16
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    onColumnResize?.(column.id, Math.max(column.minWidth ?? 80, widthOf(column) + (event.key === 'ArrowRight' ? step : -step)))
  }

  const firstColumn = visible[0]
  const stickyFirst = (c: DataTableColumn<Row>) => c === firstColumn
  const cellPad = densityCell[density]
  const showSkeleton = loading && rows.length === 0
  const showError = Boolean(error) && !loading && rows.length === 0
  const showEmpty = !loading && !error && rows.length === 0
  const errorMessage = error instanceof Error ? error.message : 'Something went wrong while loading.'
  const sortLabel = sort ? `Sorted by ${columns.find((c) => c.id === sort.id)?.header ?? sort.id}, ${sort.direction === 'asc' ? 'ascending' : 'descending'}` : ''

  const stateBlock = showError ? (
    <div role="alert" className="flex flex-col items-center gap-3 px-4 py-12 text-center">
      <HiExclamationTriangle aria-hidden="true" className="size-8 text-red-500" />
      <div>
        <p className="font-medium text-slate-900">Couldn&apos;t load {caption.toLowerCase()}</p>
        <p className="text-sm text-slate-600">{errorMessage}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="h-9 cursor-pointer rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600">
          Try again
        </button>
      )}
    </div>
  ) : showEmpty ? (
    filtered ? (
      (noResultsState ?? (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
          <HiMagnifyingGlass aria-hidden="true" className="size-8 text-slate-400" />
          <p className="font-medium text-slate-900">No results</p>
          <p className="text-sm text-slate-600">Try other words or clear the filters.</p>
        </div>
      ))
    ) : (
      (emptyState ?? (
        <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
          <HiInboxStack aria-hidden="true" className="size-8 text-slate-400" />
          <p className="font-medium text-slate-900">Nothing here yet</p>
        </div>
      ))
    )
  ) : null

  return (
    <div className={cn('relative min-w-0 rounded-xl border border-slate-200 bg-white', className)} aria-busy={loading || fetching || undefined}>
      {/* Refetch progress (thin bar on top) */}
      {fetching && !showSkeleton && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 z-30 h-0.5 overflow-hidden rounded-t-xl bg-blue-100">
          <div className="h-full w-1/3 bg-blue-600 motion-safe:animate-pulse" />
        </div>
      )}
      <span className="sr-only" aria-live="polite">
        {loading ? 'Loading' : sortLabel}
      </span>

      {/* Desktop / tablet: real table */}
      <div className={cn('hidden overflow-auto rounded-xl md:block', scrollbarThin)} style={{ maxHeight }}>
        <table className="w-full table-fixed border-separate border-spacing-0" style={{ minWidth: totalWidth }} aria-describedby={`${id}-caption`}>
          <caption id={`${id}-caption`} className="sr-only">
            {caption}
            {sortLabel && `, ${sortLabel}`}
          </caption>
          <colgroup>
            {selectable && <col style={{ width: selectWidth }} />}
            {visible.map((c) => (
              <col key={c.id} style={{ width: widthOf(c) }} />
            ))}
            {rowActions && <col style={{ width: actionsWidth }} />}
          </colgroup>
          <thead>
            <tr>
              {selectable && (
                <th scope="col" className="sticky top-0 left-0 z-20 border-b border-slate-200 bg-slate-50 px-3">
                  <input
                    type="checkbox"
                    aria-label={allOnPage ? 'Unselect all rows on this page' : 'Select all rows on this page'}
                    checked={allOnPage}
                    ref={(el) => {
                      if (el) el.indeterminate = selectedOnPage > 0 && !allOnPage
                    }}
                    onChange={togglePage}
                    disabled={rows.length === 0}
                    className={checkboxClass}
                  />
                </th>
              )}
              {visible.map((c) => {
                const active = sort?.id === c.id
                const SortIcon = !active ? HiArrowsUpDown : sort.direction === 'asc' ? HiArrowUp : HiArrowDown
                return (
                  <th
                    key={c.id}
                    scope="col"
                    aria-sort={active ? (sort.direction === 'asc' ? 'ascending' : 'descending') : c.sortable ? 'none' : undefined}
                    className={cn(
                      'relative sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-semibold tracking-wide whitespace-nowrap text-slate-600 uppercase',
                      alignClass[c.align ?? 'left'],
                      stickyFirst(c) && 'z-20 border-r',
                    )}
                    style={stickyFirst(c) ? { left: selectable ? selectWidth : 0 } : undefined}
                  >
                    {c.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(nextSort(c))}
                        className={cn(
                          'inline-flex max-w-full cursor-pointer items-center gap-1 rounded uppercase hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600',
                          active && 'text-slate-900',
                          c.align === 'right' && 'flex-row-reverse',
                        )}
                      >
                        <span className="truncate">{c.header}</span>
                        <SortIcon aria-hidden="true" className={cn('size-3.5 shrink-0', active ? 'text-blue-600' : 'text-slate-400')} />
                      </button>
                    ) : (
                      <span className="block truncate">{c.header}</span>
                    )}
                    {onColumnResize && (
                      <div
                        role="separator"
                        aria-orientation="vertical"
                        aria-label={`Resize ${c.header} column`}
                        aria-valuenow={widthOf(c)}
                        aria-valuemin={c.minWidth ?? 80}
                        tabIndex={0}
                        onPointerDown={(e) => startResize(e, c)}
                        onPointerMove={(e) => moveResize(e, c)}
                        onPointerUp={() => (resizing.current = null)}
                        onKeyDown={(e) => keyResize(e, c)}
                        className="group absolute top-0 right-0 z-10 flex h-full w-3 cursor-col-resize touch-none justify-center outline-none"
                      >
                        <span className="h-full w-0.5 bg-transparent group-hover:bg-blue-400 group-focus-visible:bg-blue-600" />
                      </div>
                    )}
                  </th>
                )
              })}
              {rowActions && (
                <th scope="col" className="sticky top-0 right-0 z-20 border-b border-l border-slate-200 bg-slate-50 px-3">
                  <span className="sr-only">Actions</span>
                </th>
              )}
            </tr>
          </thead>
          <tbody className={cn(fetching && rows.length > 0 && 'opacity-60 transition-opacity')}>
            {showSkeleton
              ? Array.from({ length: skeletonRows }, (_, i) => (
                  <tr key={i}>
                    {selectable && <td className="border-b border-slate-100 px-3 py-3" />}
                    {visible.map((c) => (
                      <td key={c.id} className="border-b border-slate-100 px-3 py-3">
                        <span aria-hidden="true" className="block h-3 rounded bg-slate-200 motion-safe:animate-pulse" style={{ width: `${50 + ((i * 7 + c.id.length * 13) % 45)}%` }} />
                      </td>
                    ))}
                    {rowActions && <td className="sticky right-0 border-b border-l border-slate-100 bg-white" />}
                  </tr>
                ))
              : rows.map((row) => {
                  const rowId = getRowId(row)
                  const checked = selectable && selectedIds.has(rowId)
                  return (
                    <tr key={rowId} aria-selected={selectable ? checked : undefined} className={cn('group', checked ? 'bg-blue-50/60' : 'hover:bg-slate-50')}>
                      {selectable && (
                        <td className={cn('sticky left-0 z-[1] border-b border-slate-100 px-3', checked ? 'bg-blue-50' : 'bg-white group-hover:bg-slate-50')}>
                          <input type="checkbox" checked={checked} onChange={() => toggleRow(rowId)} aria-label={`Select ${getRowLabel?.(row) ?? rowId}`} className={checkboxClass} />
                        </td>
                      )}
                      {visible.map((c) => (
                        <td
                          key={c.id}
                          className={cn(
                            'truncate border-b border-slate-100 px-3 text-slate-700',
                            cellPad,
                            alignClass[c.align ?? 'left'],
                            stickyFirst(c) && cn('sticky z-[1] border-r', checked ? 'bg-blue-50' : 'bg-white group-hover:bg-slate-50'),
                          )}
                          style={stickyFirst(c) ? { left: selectable ? selectWidth : 0 } : undefined}
                        >
                          {c.cell(row)}
                        </td>
                      ))}
                      {/* Pinned to the right edge, so the actions are reachable without scrolling sideways. */}
                      {rowActions && (
                        <td className={cn('sticky right-0 z-[1] border-b border-l border-slate-100 px-2 text-right', cellPad, checked ? 'bg-blue-50' : 'bg-white group-hover:bg-slate-50')}>
                          {rowActions(row)}
                        </td>
                      )}
                    </tr>
                  )
                })}
          </tbody>
        </table>
        {stateBlock}
      </div>

      {/* Phones: one card per row */}
      <div className="md:hidden">
        {showSkeleton ? (
          <ul aria-hidden="true" className="divide-y divide-slate-100">
            {Array.from({ length: 4 }, (_, i) => (
              <li key={i} className="space-y-2 p-4">
                <span className="block h-4 w-1/2 rounded bg-slate-200 motion-safe:animate-pulse" />
                <span className="block h-3 w-1/3 rounded bg-slate-200 motion-safe:animate-pulse" />
                <span className="block h-3 w-3/4 rounded bg-slate-200 motion-safe:animate-pulse" />
              </li>
            ))}
          </ul>
        ) : (
          <>
            {selectable && rows.length > 0 && (
              <label className="flex cursor-pointer items-center gap-3 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={allOnPage}
                  ref={(el) => {
                    if (el) el.indeterminate = selectedOnPage > 0 && !allOnPage
                  }}
                  onChange={togglePage}
                  className={checkboxClass}
                />
                Select all on this page
              </label>
            )}
            <ul aria-label={caption} className={cn('divide-y divide-slate-100', fetching && rows.length > 0 && 'opacity-60')}>
              {rows.map((row) => {
                const rowId = getRowId(row)
                const checked = selectable && selectedIds.has(rowId)
                const title = visible.find((c) => c.mobile === 'title') ?? firstColumn
                const subtitle = visible.find((c) => c.mobile === 'subtitle')
                const fields = visible.filter((c) => c !== title && c !== subtitle && c.mobile !== 'hidden')
                return (
                  <li key={rowId} className={cn('flex gap-3 p-4', checked && 'bg-blue-50/60')}>
                    {selectable && (
                      <input type="checkbox" checked={checked} onChange={() => toggleRow(rowId)} aria-label={`Select ${getRowLabel?.(row) ?? rowId}`} className={cn(checkboxClass, 'mt-1 shrink-0')} />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          {title && <div className="font-medium text-slate-900">{title.cell(row)}</div>}
                          {subtitle && <div className="text-[13px] text-slate-500">{subtitle.cell(row)}</div>}
                        </div>
                        {rowActions?.(row)}
                      </div>
                      {fields.length > 0 && (
                        <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[13px]">
                          {fields.map((c) => (
                            <div key={c.id} className="min-w-0">
                              <dt className="text-xs text-slate-500">{c.header}</dt>
                              <dd className="truncate text-slate-800">{c.cell(row)}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        {stateBlock}
      </div>
    </div>
  )
}
