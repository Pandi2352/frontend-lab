# Data Table – Checklist

Code: `src/components/table/data-table/`

## Features
- Generic over any row type: `DataTable<Row>` with typed column definitions (`cell`, `sortable`, `align`, `width`, `minWidth`, `hideable`, `mobile`)
- Data comes from outside (server paging / sorting / filtering); the table only shows it
- Sorting: click a header → ascending → descending → off; arrow icon; `aria-sort` on the header; sort announced
- Selection: checkbox per row with the row name as label, header checkbox for the page (dash when some are picked), selected rows highlighted, `aria-selected`
- Column resize: drag the header edge (pointer capture) or focus it and press ← / → (Shift = bigger steps); min width per column; `role="separator"` with the width
- Hidden columns and saved widths come from props (the page saves them per user)
- Density: compact / comfortable / spacious
- Sticky header and sticky first column (and checkbox column) while scrolling both ways
- States: skeleton rows on first load; dimmed rows + thin progress bar while refetching; error with message and Try again; "Nothing here yet" vs "No results" (filters active)
- Row actions column (menu per row) pinned to the right edge; menus open outside the scroll area so they are never cut off
- Phones (below md): each row becomes a card with title, subtitle and a field grid; "Select all on this page"
- `table-fixed` with a `colgroup`, so long text truncates instead of breaking the layout
- Screen readers: caption, sort state, loading announced, `aria-busy`
