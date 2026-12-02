import checklist from '@docs/components/single-file-upload.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function SingleFileUploadPage() {
  return <Checklist title="Single File Upload" markdown={checklist} />
}
