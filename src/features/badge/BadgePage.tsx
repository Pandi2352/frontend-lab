import checklist from '@docs/components/badge.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function BadgePage() {
  return <Checklist title="Badge" markdown={checklist} />
}
