import checklist from '@docs/components/toggle.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function TogglePage() {
  return <Checklist title="Toggle" markdown={checklist} />
}
