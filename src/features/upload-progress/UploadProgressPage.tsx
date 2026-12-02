import checklist from '@docs/components/upload-progress.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadProgressPage() {
  return <Checklist title="Upload Progress" markdown={checklist} />
}
