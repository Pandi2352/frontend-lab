import checklist from '@docs/components/image-preview.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function ImagePreviewPage() {
  return <Checklist title="Image Preview" markdown={checklist} />
}
