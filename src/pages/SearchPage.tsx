import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DOMAIN_MAP } from '../data/domains'
import { TOPICS } from '../data/topics'
import { KNOWLEDGE_PATHS } from '../data/paths'
import type { DomainId } from '../data/types'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { cn } from '../lib/cn'
import { ClusterDistributionD3 } from '../components/graph2d/ClusterDistributionD3'
import { EmptyPanel } from '../components/primitives/StatusFeedback'
import { CloseIcon } from '../components/primitives/Icons'

type Scope = 'all' | 'topics' | 'paths' | 'citations'

export function SearchPage() {
  const ref = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const [scope, setScope] = useState<Scope>('all')
  const query = params.get('q') ?? ''

  useDocumentTitle('Search')
  useGsapReveal(ref, [])

  const q = query.trim().toLowerCase()

  const topicHits = useMemo(() => {
    if (!q) return TOPICS
    return TOPICS.filter((topic) =>
      [
        topic.title,
        topic.subtitle,
        topic.summary,
        topic.regionLabel,
        DOMAIN_MAP[topic.domain].label,
        DOMAIN_MAP[topic.domain].regionName,
        ...topic.tags,
        ...topic.sections.flatMap((s) => [s.heading, ...s.paragraphs, s.equation?.expression ?? '']),
      ]
        .join(' ')
        .toLowerCase()
        .includes(q),
    )
  }, [q])

  const pathHits = useMemo(
    () => (q ? KNOWLEDGE_PATHS.filter((p) => `${p.title} ${p.subtitle} ${p.question}`.toLowerCase().includes(q)) : KNOWLEDGE_PATHS),
    [q],
  )

  const citationHits = useMemo(() => {
    const all = TOPICS.flatMap((topic) => topic.references.map((refItem) => ({ topic, refItem })))
    if (!q) return all
    return all.filter(({ refItem, topic }) => `${refItem.authors} ${refItem.title} ${refItem.publication} ${refItem.year} ${topic.title}`.toLowerCase().includes(q))
  }, [q])

  const counts = useMemo(() => {
    const c: Record<DomainId, number> = {
      technology: 0,
      science: 0,
      psychology: 0,
      mathematics: 0,
      philosophy: 0,
      art: 0,
      history: 0,
    }
    for (const t of topicHits) c[t.domain]++
    return c
  }, [topicHits])

  const setQuery = (val: string) => {
    const next = new URLSearchParams(params)
    if (val) next.set('q', val)
    else next.delete('q')
    setParams(next, { replace: true })
  }

  const totalVisible =
    (scope === 'all' || scope === 'topics' ? topicHits.length : 0) +
    (scope === 'all' || scope === 'paths' ? pathHits.length : 0) +
    (scope === 'all' || scope === 'citations' ? citationHits.length : 0)

  return (
    <div ref={ref} className="bg-stage text-stage-ink">
      <section className="bg-[#090F13] pt-24 pb-12 sm:pt-28 border-b border-white/10">
        <div className="atlas-container">
          <div className="relative flex items-center border-b border-white/28 mb-8">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topics, authors, concepts..."
              aria-label="Search query"
              className="w-full bg-transparent py-3 pr-12 font-serif text-[clamp(2.2rem,5.4vw,4.6rem)] leading-[1.05] tracking-[-0.02em] text-stage-ink placeholder:text-stage-muted/45 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button type="button" onClick={() => setQuery('')} aria-label="Clear search query" className="p-2 text-stage-muted hover:text-stage-ink cursor-pointer">
                <CloseIcon className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-7 flex flex-wrap gap-3 items-center">
              <span className="font-display text-[12px] text-stage-muted mr-1">Suggestions</span>
              {['entropy', 'memory', 'Kuhn', 'ethics', 'topology'].map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setQuery(term)}
                  className={cn(
                    'px-3 py-1 border font-display text-[12.5px] cursor-pointer transition-colors',
                    query.toLowerCase() === term.toLowerCase()
                      ? 'bg-oxide border-oxide text-[#070B0E] font-medium'
                      : 'border-white/18 text-stage-muted hover:text-stage-ink hover:border-white/35',
                  )}
                >
                  {term}
                </button>
              ))}
            </div>
            <div className="lg:col-span-5">
              <ClusterDistributionD3 counts={counts} />
            </div>
          </div>
        </div>
      </section>

      <div className="atlas-container py-12">
        <div role="tablist" aria-label="Search scope" className="flex items-center gap-8 overflow-x-auto border-b border-white/12 pb-1 mb-10">
          {([
            { id: 'all', label: `All (${topicHits.length + pathHits.length + citationHits.length})` },
            { id: 'topics', label: `Topics (${topicHits.length})` },
            { id: 'paths', label: `Paths (${pathHits.length})` },
            { id: 'citations', label: `Literature (${citationHits.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={scope === item.id}
              data-active={scope === item.id ? 'true' : 'false'}
              onClick={() => setScope(item.id)}
              className={cn(
                'arch-link min-h-[40px] pb-2 font-display text-[14px] whitespace-nowrap cursor-pointer tabular-nums',
                scope === item.id ? 'text-stage-ink font-medium' : 'text-stage-muted hover:text-stage-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {totalVisible === 0 ? (
          <EmptyPanel title="No matches found" description="Try a broader concept such as physics, entropy, memory, ethics, or topology." />
        ) : (
          <div className="flex flex-col gap-14">
            {(scope === 'all' || scope === 'topics') && topicHits.length > 0 && (
              <section>
                <h2 className="font-display text-[13px] font-medium text-stage-muted mb-4">Topics ({topicHits.length})</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {topicHits.map((topic) => (
                    <article key={topic.slug} className="bg-[#0D1419] border border-white/12 p-6 flex flex-col justify-between gap-4">
                      <div>
                        <span className="font-display text-[12px] font-medium" style={{ color: DOMAIN_MAP[topic.domain].accentLight }}>
                          {DOMAIN_MAP[topic.domain].label}, {DOMAIN_MAP[topic.domain].regionName}
                        </span>
                        <h3 className="font-serif text-[30px] leading-tight mt-1">
                          <Link to={`/topic/${topic.slug}`} className="text-stage-ink hover:text-oxide-soft">{topic.title}</Link>
                        </h3>
                        <p className="text-[14px] text-slate mt-2">{topic.summary}</p>
                      </div>
                      <div className="flex gap-5 pt-3 border-t border-white/10 font-display text-[12.5px]">
                        <Link to={`/topic/${topic.slug}`} className="text-oxide-soft underline underline-offset-4 hover:text-stage-ink">Read</Link>
                        <Link to={`/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">3D</Link>
                        <Link to={`/universe?mode=2d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">2D map</Link>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}

            {(scope === 'all' || scope === 'paths') && pathHits.length > 0 && (
              <section>
                <h2 className="font-display text-[13px] font-medium text-stage-muted mb-4">Knowledge paths ({pathHits.length})</h2>
                <div className="border-t border-white/12">
                  {pathHits.map((path) => (
                    <Link key={path.id} to={`/paths?path=${path.id}`} className="py-5 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-white/10 hover:text-oxide-soft transition-colors group">
                      <div>
                        <p className="font-serif text-[30px] leading-none text-stage-ink group-hover:text-oxide-soft">{path.title}</p>
                        <p className="text-[14.5px] text-slate mt-1.5">{path.question}</p>
                      </div>
                      <span className="font-display text-[12.5px] text-stage-muted shrink-0">{path.steps.length} topics</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {(scope === 'all' || scope === 'citations') && citationHits.length > 0 && (
              <section>
                <h2 className="font-display text-[13px] font-medium text-stage-muted mb-4">References ({citationHits.length})</h2>
                <div className="border-t border-white/12">
                  {citationHits.map(({ topic, refItem }, i) => (
                    <div key={`${topic.slug}-${i}`} className="py-4 flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-white/10">
                      <p className="text-[14px] text-slate max-w-[70ch]">
                        <span className="text-stage-ink font-medium">{refItem.authors}</span> ({refItem.year}). <em className="italic">{refItem.title}</em>. {refItem.publication}.
                      </p>
                      <Link to={`/topic/${topic.slug}#literature`} className="font-display text-[12.5px] text-oxide-soft hover:text-stage-ink shrink-0">{topic.title}</Link>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
