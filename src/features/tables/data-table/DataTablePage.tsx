import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { HiArrowPath, HiEllipsisVertical, HiTrash } from 'react-icons/hi2'
import { DataTable, type TableDensity, type TableSort } from '@/components/table/data-table'
import { TablePagination } from '@/components/table/table-pagination'
import { TableSearch } from '@/components/table/table-search'
import { FacetFilter } from '@/components/table/facet-filter'
import { FilterChips, type FilterChip } from '@/components/table/filter-chips'
import { ColumnVisibilityMenu } from '@/components/table/column-visibility-menu'
import { DensityToggle } from '@/components/table/density-toggle'
import { BulkActionBar } from '@/components/table/bulk-action-bar'
import { ExportButton, type ExportScope } from '@/components/table/export-button'
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog'
import { DropdownMenu } from '@/components/ui/dropdown-menu'
import { toast } from '@/components/ui/toast'
import { useLocalStorage, useQueryParams } from '@/hooks'
import { invalidateQueries, setQueryData, useQuery } from '@/lib/query/useQuery'
import { downloadCsv } from '@/lib/table/csv'
import {
  deleteEmployees,
  departments,
  fetchAllEmployees,
  fetchEmployees,
  restoreEmployeeStatus,
  locations,
  statuses,
  updateEmployeeStatus,
  type EmployeePage,
  type EmployeeQuery,
  type EmployeeStatus,
  type SortKey,
} from './data/employees'
import { employeeColumns, employeeCsv, statusLabel } from './employeeColumns'
import { EmployeeDrawer } from './EmployeeDrawer'

// Everything that defines the result lives in the URL: shareable, survives reload, back button works.
// `employee` = the open details drawer, so it can be linked and the back button closes it.
const urlDefaults = { q: '', dept: '', status: '', loc: '', sort: '', dir: 'asc', page: 1, size: 25, employee: '' }
// The user's table layout (per browser).
const layoutKey = 'frontend-lab:employees-table:v1'
const defaultLayout: { hidden: string[]; widths: Record<string, number>; density: TableDensity } = { hidden: [], widths: {}, density: 'comfortable' }

const list = (csv: string) => (csv ? csv.split(',') : [])
const toCsvParam = (values: string[]) => values.join(',')

export function DataTablePage() {
  const [params, setParams] = useQueryParams(urlDefaults)
  const navigate = useNavigate()
  // Opened from the table = a new history entry, so closing goes back (Back never shows a duplicate page).
  // Opened from a shared link = just remove the parameter.
  const [drawerPushed, setDrawerPushed] = useState(false)
  const openDrawer = (employeeId: string) => {
    setDrawerPushed(true)
    setParams({ employee: employeeId }, { replace: false })
  }
  const closeDrawer = () => {
    if (drawerPushed) {
      setDrawerPushed(false)
      navigate(-1)
    } else setParams({ employee: '' })
  }
  const [layout, setLayout] = useLocalStorage(layoutKey, defaultLayout)

  const query: EmployeeQuery = {
    search: params.q,
    departments: list(params.dept),
    statuses: list(params.status),
    locations: list(params.loc),
    sort: params.sort as SortKey | '',
    direction: params.dir === 'desc' ? 'desc' : 'asc',
    page: Math.max(1, params.page),
    pageSize: [10, 25, 50, 100].includes(params.size) ? params.size : 25,
  }
  const key = `employees:${JSON.stringify(query)}`
  const { data, error, isLoading, isFetching, refetch } = useQuery<EmployeePage>({ key, queryFn: (signal) => fetchEmployees(query, signal) })
  const rows = error ? [] : (data?.items ?? [])
  const total = error ? 0 : (data?.total ?? 0)
  const filtered = Boolean(query.search || query.departments.length || query.statuses.length || query.locations.length)

  // Selection: kept across pages, cleared when the filters change (so hidden rows are never acted on).
  const [selected, setSelected] = useState<Set<string>>(() => new Set())
  const [allMatching, setAllMatching] = useState(false)
  const filterKey = JSON.stringify([query.search, query.departments, query.statuses, query.locations])
  const [lastFilterKey, setLastFilterKey] = useState(filterKey)
  if (filterKey !== lastFilterKey) {
    setLastFilterKey(filterKey)
    setSelected(new Set())
    setAllMatching(false)
  }
  const clearSelection = () => {
    setSelected(new Set())
    setAllMatching(false)
  }

  // Page out of range after deletes / filters: go to the last page.
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize))
  useEffect(() => {
    if (data && !error && query.page > pageCount) setParams({ page: pageCount })
  }, [data, error, query.page, pageCount, setParams])

  const [busy, setBusy] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{ ids: string[] | 'selection'; label: string } | null>(null)

  const targetIds = async () => (allMatching ? (await fetchAllEmployees(query)).map((e) => e.id) : [...selected])
  const plural = (n: number) => `${n.toLocaleString()} ${n === 1 ? 'employee' : 'employees'}`

  const changeStatus = async (ids: string[] | 'selection', status: EmployeeStatus) => {
    setBusy('status')
    const list = ids === 'selection' ? await targetIds() : ids
    // Optimistic: show the new status at once, undo if the server fails.
    const old = setQueryData<EmployeePage>(key, (page) => page && { ...page, items: page.items.map((e) => (list.includes(e.id) ? { ...e, status } : e)) })
    try {
      const previous = await updateEmployeeStatus(list, status)
      toast.success(`${plural(list.length)} marked as ${statusLabel(status).toLowerCase()}`, {
        action: {
          label: 'Undo',
          onClick: () =>
            void toast.promise(
              restoreEmployeeStatus(previous).then(() => invalidateQueries('employees')),
              { loading: 'Undoing…', success: 'Status change undone', error: 'Could not undo' },
            ),
        },
      })
      if (ids === 'selection') clearSelection()
    } catch {
      setQueryData<EmployeePage>(key, () => old)
      toast.error('Could not change the status', { description: 'Nothing was changed. Try again.' })
    } finally {
      invalidateQueries('employees')
      setBusy(null)
    }
  }

  const remove = async (ids: string[] | 'selection') => {
    const list = ids === 'selection' ? await targetIds() : ids
    await deleteEmployees(list)
    toast.success(`${plural(list.length)} deleted`)
    if (list.includes(params.employee)) closeDrawer()
    setSelected((current) => new Set([...current].filter((id) => !list.includes(id))))
    if (ids === 'selection') clearSelection()
    invalidateQueries('employees')
    setConfirmDelete(null)
  }

  const exportCsv = async (scope: ExportScope) => {
    setBusy('export')
    const work = (async () => {
      const all = scope === 'page' ? rows : await fetchAllEmployees(query)
      const chosen = scope === 'selected' && !allMatching ? all.filter((e) => selected.has(e.id)) : all
      await downloadCsv(`employees-${new Date().toISOString().slice(0, 10)}`, chosen, employeeCsv)
      return chosen.length
    })()
    try {
      await toast.promise(work, { loading: 'Preparing CSV…', success: (n) => `Exported ${plural(n)} to CSV`, error: 'Export failed. Try again.' })
    } catch {
      // shown in the toast
    } finally {
      setBusy(null)
    }
  }

  const sort: TableSort = query.sort ? { id: query.sort, direction: query.direction } : null
  const setFilter = (name: 'dept' | 'status' | 'loc', values: string[]) => setParams({ [name]: toCsvParam(values), page: 1 })
  const chips: FilterChip[] = [
    ...(query.search ? [{ key: 'q', label: 'Search', value: `“${query.search}”`, onRemove: () => setParams({ q: '', page: 1 }) }] : []),
    ...query.departments.map((d) => ({ key: `d-${d}`, label: 'Department', value: d, onRemove: () => setFilter('dept', query.departments.filter((x) => x !== d)) })),
    ...query.statuses.map((s) => ({ key: `s-${s}`, label: 'Status', value: statusLabel(s), onRemove: () => setFilter('status', query.statuses.filter((x) => x !== s)) })),
    ...query.locations.map((l) => ({ key: `l-${l}`, label: 'Location', value: l, onRemove: () => setFilter('loc', query.locations.filter((x) => x !== l)) })),
  ]
  const resetFilters = () => setParams({ q: '', dept: '', status: '', loc: '', page: 1 })
  const selectedCount = allMatching ? total : selected.size

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Employees</h1>
          <p className="text-sm text-slate-500">
            {data ? `${data.grandTotal.toLocaleString()} people` : 'Loading…'} · server-side search, filters, sorting and paging · type “error” to see the error state
          </p>
        </div>
        <button
          type="button"
          onClick={refetch}
          className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-600"
        >
          <HiArrowPath aria-hidden="true" className={isFetching ? 'size-4 motion-safe:animate-spin' : 'size-4'} />
          Refresh
        </button>
      </header>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        <TableSearch value={query.search} onSearch={(q) => setParams({ q, page: 1 })} placeholder="Search name, email, role or ID" loading={isFetching && Boolean(query.search)} className="w-full sm:w-72" />
        <FacetFilter label="Department" options={departments.map((d) => ({ value: d, label: d }))} counts={data?.facets.departments} selected={query.departments} onChange={(v) => setFilter('dept', v)} />
        <FacetFilter label="Status" options={statuses} counts={data?.facets.statuses} selected={query.statuses} onChange={(v) => setFilter('status', v)} />
        <FacetFilter label="Location" options={locations.map((l) => ({ value: l, label: l }))} counts={data?.facets.locations} selected={query.locations} onChange={(v) => setFilter('loc', v)} />
        <div className="ml-auto flex items-center gap-2">
          <DensityToggle value={layout.density} onChange={(density) => setLayout((l) => ({ ...l, density }))} />
          <ColumnVisibilityMenu
            columns={employeeColumns}
            hidden={layout.hidden}
            onHiddenChange={(hidden) => setLayout((l) => ({ ...l, hidden }))}
            onReset={() => setLayout(defaultLayout)}
          />
          <ExportButton selectedCount={selectedCount} pageCount={rows.length} totalCount={total} onExport={(scope) => void exportCsv(scope)} exporting={busy === 'export'} />
        </div>
      </div>

      <FilterChips chips={chips} onClearAll={resetFilters} />


      <BulkActionBar count={selected.size} total={total} allMatching={allMatching} onSelectAllMatching={() => setAllMatching(true)} onClear={clearSelection} itemName="employees">
        <DropdownMenu
          triggerLabel={busy === 'status' ? 'Updating…' : 'Change status'}
          size="sm"
          disabled={busy !== null}
          items={statuses.map((s) => ({ id: s.value, label: s.label, onSelect: () => void changeStatus('selection', s.value) }))}
        />
        <button
          type="button"
          onClick={() => setConfirmDelete({ ids: 'selection', label: plural(selectedCount) })}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-red-600 px-3 text-sm font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          <HiTrash aria-hidden="true" className="size-4" />
          Delete
        </button>
      </BulkActionBar>

      <DataTable
        caption="Employees"
        columns={employeeColumns}
        rows={rows}
        getRowId={(e) => e.id}
        getRowLabel={(e) => e.name}
        loading={isLoading}
        fetching={isFetching}
        error={error}
        onRetry={refetch}
        sort={sort}
        onSortChange={(next) => setParams({ sort: next?.id ?? '', dir: next?.direction ?? 'asc', page: 1 })}
        selectedIds={allMatching ? new Set(rows.map((e) => e.id)) : selected}
        onSelectedIdsChange={(ids) => {
          setAllMatching(false)
          setSelected(ids)
        }}
        hiddenColumns={layout.hidden}
        columnWidths={layout.widths}
        onColumnResize={(id, width) => setLayout((l) => ({ ...l, widths: { ...l.widths, [id]: width } }))}
        density={layout.density}
        filtered={filtered}
        skeletonRows={Math.min(query.pageSize, 10)}
        noResultsState={
          <div className="flex flex-col items-center gap-2 px-4 py-12 text-center">
            <p className="font-medium text-slate-900">No employees match</p>
            <p className="text-sm text-slate-600">Try other words or remove some filters.</p>
            <button type="button" onClick={resetFilters} className="mt-1 h-9 cursor-pointer rounded-md border border-slate-300 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
              Clear filters
            </button>
          </div>
        }
        rowActions={(e) => (
          <DropdownMenu
            triggerIcon={<HiEllipsisVertical />}
            triggerAriaLabel={`Actions for ${e.name}`}
            triggerVariant="ghost"
            size="sm"
            items={[
              { id: 'view', label: 'View details', onSelect: () => openDrawer(e.id) },
              { id: 'copy', label: 'Copy email', onSelect: () => void navigator.clipboard?.writeText(e.email).then(() => toast.success('Email copied', { description: e.email, id: 'copy-email' })) },
              { type: 'separator' },
              ...statuses.filter((s) => s.value !== e.status).map((s) => ({ id: s.value, label: `Mark as ${s.label.toLowerCase()}`, onSelect: () => void changeStatus([e.id], s.value) })),
              { type: 'separator' },
              { id: 'delete', label: 'Delete', danger: true, icon: <HiTrash />, onSelect: () => setConfirmDelete({ ids: [e.id], label: e.name }) },
            ]}
          />
        )}
      />

      {/* Only with real numbers: never "No employees" while the first page is loading. */}
      {!error && data && (
        <TablePagination
          page={query.page}
          pageSize={query.pageSize}
          total={total}
          itemName="employees"
          disabled={isLoading}
          onPageChange={(page) => setParams({ page })}
          onPageSizeChange={(size) => setParams({ size, page: 1 })}
          className="max-md:mb-20"
        />
      )}

      <EmployeeDrawer
        employeeId={params.employee}
        onClose={closeDrawer}
        onChangeStatus={(id, status) => void changeStatus([id], status)}
        onDelete={(e) => setConfirmDelete({ ids: [e.id], label: e.name })}
      />

      <ConfirmationDialog
        open={confirmDelete !== null}
        title={`Delete ${confirmDelete?.label ?? ''}?`}
        message="This removes them from the directory. It can't be undone."
        confirmText="Delete"
        onConfirm={() => remove(confirmDelete!.ids)}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  )
}
