/*
  Search entries built from the docs: every roadmap phase, guide and interview topic, their section headings,
  and the topic lines inside them (so "useEffect" or "CSP" finds the right section).
  Loaded only when search opens (dynamic import), so the docs don't weigh down the first load.
*/
import { slugify } from '@/components/docs/doc-utils'

export type SearchEntry = {
  title: string
  /** Where it lives, e.g. "Roadmap › React core & rendering". */
  context: string
  path: string
  kind: 'page' | 'section' | 'topic'
}

const phases = import.meta.glob<string>('@docs/roadmap/*.md', { query: '?raw', import: 'default', eager: true })
const guides = import.meta.glob<string>('@docs/guides/*.md', { query: '?raw', import: 'default', eager: true })
const interview = import.meta.glob<string>('@docs/interview/*.md', { query: '?raw', import: 'default', eager: true })

/** Markdown inline -> plain text. */
const plain = (text: string) =>
  text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*]/g, '')
    .trim()

function entriesFor(markdown: string, path: string, group: string): SearchEntry[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n')
  const pageTitle = plain(lines.find((l) => l.startsWith('# '))?.slice(2) ?? path)
  const entries: SearchEntry[] = [{ title: pageTitle, context: group, path, kind: 'page' }]
  let section = ''
  let inCode = false
  for (const line of lines) {
    if (line.startsWith('```')) inCode = !inCode
    if (inCode) continue
    const heading = line.match(/^#{2,3} (.+)/)
    if (heading) {
      section = plain(heading[1])
      if (section !== 'Related') entries.push({ title: section, context: `${group} › ${pageTitle}`, path: `${path}#${slugify(heading[1])}`, kind: 'section' })
    } else if (line.startsWith('- ') && section && section !== 'Related') {
      entries.push({ title: plain(line.slice(2)), context: `${pageTitle} › ${section}`, path: `${path}#${slugify(section)}`, kind: 'topic' })
    }
  }
  return entries
}

export const docEntries: SearchEntry[] = [
  ...Object.entries(guides).flatMap(([file, md]) => entriesFor(md, `/roadmap/${file.split('/').pop()!.replace('.md', '')}`, 'Guides')),
  ...Object.entries(interview).flatMap(([file, md]) => entriesFor(md, `/interview/${file.split('/').pop()!.replace(/^\d+-|\.md$/g, '')}`, 'Interview')),
  ...Object.entries(phases).flatMap(([file, md]) => entriesFor(md, `/roadmap/${file.split('/').pop()!.replace(/^\d+-|\.md$/g, '')}`, 'Roadmap')),
]
