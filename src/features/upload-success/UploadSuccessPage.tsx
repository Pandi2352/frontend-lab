import checklist from '@docs/components/upload-success.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadSuccessPage() {
  return <Checklist title="Upload Success" markdown={checklist} />
}
