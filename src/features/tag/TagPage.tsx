import checklist from '@docs/components/tag.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function TagPage() {
  return <Checklist title="Tag" markdown={checklist} />
}
