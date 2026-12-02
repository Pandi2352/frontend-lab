import checklist from '@docs/components/file-replace-button.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileReplaceButtonPage() {
  return <Checklist title="File Replace Button" markdown={checklist} />
}
