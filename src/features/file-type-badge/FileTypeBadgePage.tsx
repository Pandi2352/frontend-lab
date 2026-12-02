import checklist from '@docs/components/file-type-badge.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileTypeBadgePage() {
  return <Checklist title="File Type Badge" markdown={checklist} />
}
