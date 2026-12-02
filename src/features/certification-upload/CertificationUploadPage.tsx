import checklist from '@docs/components/certification-upload.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function CertificationUploadPage() {
  return <Checklist title="Certification Upload" markdown={checklist} />
}
