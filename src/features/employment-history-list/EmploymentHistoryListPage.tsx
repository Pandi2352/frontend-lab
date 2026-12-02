import checklist from '@docs/components/employment-history-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentHistoryListPage() {
  return <Checklist title="Employment History List" markdown={checklist} />
}
