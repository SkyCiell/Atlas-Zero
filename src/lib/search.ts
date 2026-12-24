import type { DomainId, KnowledgeTopic } from '../data/types'
import { DOMAIN_MAP } from '../data/domains'

export type SortMode = 'domain' | 'title' | 'year'

export function filterTopics(
  topics: KnowledgeTopic[],
  opts: { query: string; domain: DomainId | 'all'; tag: string | null; sort: SortMode },
): KnowledgeTopic[] {
  const q = opts.query.trim().toLowerCase()
  const filtered = topics.filter((topic) => {
    if (opts.domain !== 'all' && topic.domain !== opts.domain) return false
    if (opts.tag && !topic.tags.includes(opts.tag)) return false
    if (!q) return true

    const domainMeta = DOMAIN_MAP[topic.domain]
    const citations = topic.references
      .map((r) => `${r.authors} ${r.title} ${r.publication}`)
      .join(' ')
      .toLowerCase()
    const corpus = [
      topic.title,
      topic.subtitle,
      topic.summary,
      topic.era,
      topic.regionLabel,
      domainMeta.label,
      domainMeta.regionName,
      ...topic.tags,
      citations,
    ]
      .join(' ')
      .toLowerCase()
    return corpus.includes(q)
  })

  return [...filtered].sort((a, b) => {
    if (opts.sort === 'title') return a.title.localeCompare(b.title)
    if (opts.sort === 'year') return a.yearNumeric - b.yearNumeric
    const cmp = DOMAIN_MAP[a.domain].label.localeCompare(DOMAIN_MAP[b.domain].label)
    return cmp !== 0 ? cmp : a.title.localeCompare(b.title)
  })
}

export function getAllTags(topics: KnowledgeTopic[]): string[] {
  const set = new Set<string>()
  for (const t of topics) for (const tag of t.tags) set.add(tag)
  return Array.from(set).sort((a, b) => a.localeCompare(b))
}
