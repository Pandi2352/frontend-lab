import checklist from '@docs/components/career-objective-textarea.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CareerObjectiveTextareaPage() {
  return <Checklist title="Career Objective Textarea" markdown={checklist} />
}
