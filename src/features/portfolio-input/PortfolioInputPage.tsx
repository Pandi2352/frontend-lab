import checklist from '@docs/components/portfolio-input.md?raw'
import { Checklist } from '@/components/docs/Checklist'

export function PortfolioInputPage() {
  return <Checklist title="Portfolio Input" markdown={checklist} />
}
