import checklist from '@docs/components/pdf-preview.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function PdfPreviewPage() {
  return <Checklist title="PDF Preview" markdown={checklist} />
}
