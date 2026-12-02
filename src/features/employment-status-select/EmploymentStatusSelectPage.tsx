import checklist from '@docs/components/employment-status-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentStatusSelectPage() {
  return <Checklist title="Employment Status Select" markdown={checklist} />
}
