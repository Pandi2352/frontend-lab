import checklist from '@docs/components/file-thumbnail.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function FileThumbnailPage() {
  return <Checklist title="File Thumbnail" markdown={checklist} />
}
