import checklist from '@docs/components/alert.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function AlertPage() {
  return <Checklist title="Alert" markdown={checklist} />
}
