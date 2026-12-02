import checklist from '@docs/components/file-details.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileDetailsPage() {
  return <Checklist title="File Details" markdown={checklist} />
}
