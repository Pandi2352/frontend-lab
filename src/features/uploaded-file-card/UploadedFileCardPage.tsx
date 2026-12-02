import checklist from '@docs/components/uploaded-file-card.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadedFileCardPage() {
  return <Checklist title="Uploaded File Card" markdown={checklist} />
}
