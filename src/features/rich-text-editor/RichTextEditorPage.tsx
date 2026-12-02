import checklist from '@docs/components/rich-text-editor.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function RichTextEditorPage() {
  return <Checklist title="Rich Text Editor" markdown={checklist} />
}
