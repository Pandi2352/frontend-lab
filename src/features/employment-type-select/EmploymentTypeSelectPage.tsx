import checklist from '@docs/components/employment-type-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentTypeSelectPage() {
  return <Checklist title="Employment Type Select" markdown={checklist} />
}
