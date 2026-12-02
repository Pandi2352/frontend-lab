import checklist from '@docs/components/upload-status.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadStatusPage() {
  return <Checklist title="Upload Status" markdown={checklist} />
}
