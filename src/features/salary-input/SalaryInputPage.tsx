import checklist from '@docs/components/salary-input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SalaryInputPage() {
  return <Checklist title="Salary Input" markdown={checklist} />
}
