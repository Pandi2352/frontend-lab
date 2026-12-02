import checklist from '@docs/components/table-search.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function TableSearchPage() {
  return <Checklist title="Table Search" markdown={checklist} />
}
