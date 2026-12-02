import checklist from '@docs/components/salary-display.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SalaryDisplayPage() {
  return <Checklist title="Salary Display" markdown={checklist} />
}
