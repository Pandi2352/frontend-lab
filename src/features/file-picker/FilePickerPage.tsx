import checklist from '@docs/components/file-picker.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FilePickerPage() {
  return <Checklist title="File Picker" markdown={checklist} />
}
