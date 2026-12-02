import checklist from '@docs/components/uploaded-file-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UploadedFileListPage() {
  return <Checklist title="Uploaded File List" markdown={checklist} />
}
