import checklist from '@docs/components/upload-error.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadErrorPage() {
  return <Checklist title="Upload Error" markdown={checklist} />
}
