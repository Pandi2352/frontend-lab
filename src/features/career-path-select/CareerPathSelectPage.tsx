import checklist from '@docs/components/career-path-select.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CareerPathSelectPage() {
  return <Checklist title="Career Path Select" markdown={checklist} />
}
