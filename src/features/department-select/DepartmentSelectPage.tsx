import checklist from '@docs/components/department-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function DepartmentSelectPage() {
  return <Checklist title="Department Select" markdown={checklist} />
}
