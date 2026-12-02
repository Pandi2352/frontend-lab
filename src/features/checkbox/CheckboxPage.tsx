import checklist from '@docs/components/checkbox.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CheckboxPage() {
  return <Checklist title="Checkbox" markdown={checklist} />
}
