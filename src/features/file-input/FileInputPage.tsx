import checklist from '@docs/components/file-input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileInputPage() {
  return <Checklist title="File Input" markdown={checklist} />
}
