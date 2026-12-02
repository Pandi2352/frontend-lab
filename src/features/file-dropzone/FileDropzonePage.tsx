import checklist from '@docs/components/file-dropzone.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileDropzonePage() {
  return <Checklist title="File Dropzone" markdown={checklist} />
}
