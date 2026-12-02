import checklist from '@docs/components/currently-working-checkbox.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CurrentlyWorkingCheckboxPage() {
  return <Checklist title="Currently Working Checkbox" markdown={checklist} />
}
