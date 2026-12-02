import checklist from '@docs/components/employment-document-list.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function EmploymentDocumentListPage() {
  return <Checklist title="Employment Document List" markdown={checklist} />
}
