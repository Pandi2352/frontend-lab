import checklist from '@docs/components/file-preview.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FilePreviewPage() {
  return <Checklist title="File Preview" markdown={checklist} />
}
