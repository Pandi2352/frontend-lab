# Table Pagination – Checklist

Code: `src/components/table/table-pagination/`

## Features
- "Showing 26–50 of 500 employees" (announced politely)
- First / previous / page numbers with … / next / last
- Current page `aria-current="page"`, ends disabled
- Page size select (10 / 25 / 50 / 100)
- Phones: "Page 2 of 20" with previous / next only
- Clamps a page number that is out of range
