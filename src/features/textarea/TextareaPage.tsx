import checklist from '@docs/components/textarea.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function TextareaPage() {
  return <Checklist title="Textarea" markdown={checklist} />
}
