import checklist from '@docs/components/url-preview.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function UrlPreviewPage() {
  return <Checklist title="URL Preview" markdown={checklist} />
}
