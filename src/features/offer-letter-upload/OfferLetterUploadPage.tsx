import checklist from '@docs/components/offer-letter-upload.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function OfferLetterUploadPage() {
  return <Checklist title="Offer Letter Upload" markdown={checklist} />
}
