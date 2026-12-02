import checklist from '@docs/components/data-table.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function DataTableChecklistPage() {
  return <Checklist title="Data Table" markdown={checklist} />
}
