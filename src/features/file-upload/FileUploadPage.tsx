import checklist from '@docs/components/file-upload.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileUploadPage() {
  return <Checklist title="File Upload" markdown={checklist} />
}
