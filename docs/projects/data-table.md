# Data Table

The second big project after the multi-step form: an employees directory with server-side search, filters, sorting and paging. Page: Tables → Data Table (`/tables/data-table`).

## Features done
- 500 mock employees from an in-memory API (`features/tables/data-table/data/employees.ts`)
  - Search, filters, sorting and paging happen "on the server"; one page comes back with the total and facet counts
  - 250–650 ms delay, abortable; search text containing "error" returns a 500
- Everything that defines the result is in the URL: `?q=&dept=&status=&loc=&sort=&dir=&page=&size=`
  - Shareable links, reload keeps the view, back / forward work
  - Changing a filter or search goes back to page 1; a page past the end jumps to the last page
- Search: debounced (350 ms), Enter / Escape, "/" shortcut
- Filters: Department, Status, Location with counts per option; active filters as chips; Clear all
- Sorting by every column except email (ascending → descending → off)
- Pagination with page sizes 10 / 25 / 50 / 100
- Selection kept across pages; cleared when filters change; "Select all N matching"
- Bulk actions: change status (optimistic, rolled back on failure), delete (with confirmation), export
- Row actions: copy email, change status, delete
- Export CSV: selected, this page or all matching (Excel-safe, formula injection blocked)
- Layout per user (localStorage): hidden columns, column widths, density; Reset layout
- States: skeleton rows, refetch progress bar (old page stays visible), error with Try again, no results with Clear filters
- Phones: rows become cards, bulk bar sticks to the bottom
- Refresh button; data cached per query for 30 s
- Toasts for every action: status change with Undo, delete, export (loading → done), copy email
- Employee details drawer from the row menu, in the URL (`?employee=EMP-1001`): linkable, back button closes it

## How it is built
- `useQuery` (`lib/query/useQuery.ts`): small own version of TanStack Query
  - Cache per key, shared requests, staleTime, keep previous data, abort on key change, `invalidateQueries`, `setQueryData` for optimistic updates
- `useQueryParams` for URL state, `useLocalStorage` for the layout, `useDebouncedCallback` and `useHotkey` in the search
- Components in `src/components/table/`: DataTable, TablePagination, TableSearch, FacetFilter, FilterChips, ColumnVisibilityMenu, DensityToggle, BulkActionBar, ExportButton
- Column definitions in `employeeColumns.tsx` (cells + CSV columns)

## Ideas for later
- Virtualized rows for 10,000+ rows on one page
- Column reordering (drag + keyboard), pinned right column
- Saved views (named filter sets)
- Inline editing with validation
- Expandable rows / detail drawer
- Server-driven column filters (ranges for salary and dates)
