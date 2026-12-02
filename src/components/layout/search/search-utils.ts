import type { SearchEntry } from './search-index'

const kindRank = { page: 0, section: 1, topic: 2 }

/** Every word must appear in the title or context; title matches and pages rank first. */
export function searchEntries(entries: SearchEntry[], query: string, limit = 40) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored: { entry: SearchEntry; score: number }[] = []
  for (const entry of entries) {
    const title = entry.title.toLowerCase()
    const haystack = `${title} ${entry.context.toLowerCase()}`
    if (!words.every((w) => haystack.includes(w))) continue
    const q = words.join(' ')
    let score = kindRank[entry.kind] * 10
    if (title === q) score -= 30
    else if (title.startsWith(q)) score -= 20
    else if (title.includes(q)) score -= 10
    else if (!words.every((w) => title.includes(w))) score += 15
    scored.push({ entry, score: score + title.length / 100 })
  }
  // Same place twice (a topic and its section): keep the best one.
  const seen = new Set<string>()
  return scored
    .sort((a, b) => a.score - b.score)
    .map((s) => s.entry)
    .filter((e) => {
      const key = `${e.kind}|${e.path}|${e.title}`
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
    .slice(0, limit)
}
