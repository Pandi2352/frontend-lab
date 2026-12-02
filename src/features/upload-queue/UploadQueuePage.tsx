import checklist from '@docs/components/upload-queue.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadQueuePage() {
  return <Checklist title="Upload Queue" markdown={checklist} />
}
