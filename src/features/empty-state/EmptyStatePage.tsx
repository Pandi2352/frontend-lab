import checklist from '@docs/components/empty-state.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmptyStatePage() {
  return <Checklist title="Empty State" markdown={checklist} />
}
