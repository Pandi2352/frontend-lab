import checklist from '@docs/components/document-preview.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function DocumentPreviewPage() {
  return <Checklist title="Document Preview" markdown={checklist} />
}
