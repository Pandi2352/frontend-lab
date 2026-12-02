/*
  Export menu: selected rows, this page, or everything matching the filters (CSV).
  Usage:
    <ExportButton selectedCount={selected.size} pageCount={rows.length} totalCount={total} onExport={(scope) => …} exporting={busy} />
  - Options with nothing to export are disabled; spinner while the file is prepared.
*/
import { HiArrowDownTray } from 'react-icons/hi2'
import { DropdownMenu } from '@/components/ui/dropdown-menu'

export type ExportScope = 'selected' | 'page' | 'all'

export function ExportButton({
  selectedCount,
  pageCount,
  totalCount,
  onExport,
  exporting = false,
}: {
  selectedCount: number
  pageCount: number
  totalCount: number
  onExport: (scope: ExportScope) => void
  exporting?: boolean
}) {
  return (
    <DropdownMenu
      triggerLabel={exporting ? 'Exporting…' : <span className="hidden sm:inline">Export</span>}
      triggerIcon={exporting ? <span className="block size-4 rounded-full border-2 border-slate-300 border-t-blue-600 motion-safe:animate-spin" /> : <HiArrowDownTray />}
      triggerAriaLabel="Export CSV"
      disabled={exporting}
      items={[
        { type: 'label', label: 'Download CSV' },
        { id: 'selected', label: `Selected rows (${selectedCount})`, disabled: selectedCount === 0, onSelect: () => onExport('selected') },
        { id: 'page', label: `This page (${pageCount})`, disabled: pageCount === 0, onSelect: () => onExport('page') },
        { id: 'all', label: `All matching (${totalCount.toLocaleString()})`, disabled: totalCount === 0, onSelect: () => onExport('all') },
      ]}
    />
  )
}
