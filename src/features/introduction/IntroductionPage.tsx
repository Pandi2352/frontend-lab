import markdown from '@docs/introduction.md?raw'
import { MarkdownDoc } from '@/components/docs/MarkdownDoc'

export function IntroductionPage() {
  return <MarkdownDoc markdown={markdown} />
}
