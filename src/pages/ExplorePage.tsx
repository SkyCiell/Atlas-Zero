import { Suspense, lazy, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DOMAINS, DOMAIN_MAP } from '../data/domains'
import { TOPICS } from '../data/topics'
import type { DomainId } from '../data/types'
import { filterTopics, getAllTags } from '../lib/search'
import type { SortMode } from '../lib/search'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { cn } from '../lib/cn'
import { SpecimenPlate } from '../components/visuals/SpecimenPlate'
import { QueryField, SelectField } from '../components/primitives/Field'
import { NeuralPopover } from '../components/primitives/NeuralDropdown'
import { EmptyPanel } from '../components/primitives/StatusFeedback'
import { BookmarkIcon, ChatIcon } from '../components/primitives/Icons'

const TopicNodePreview = lazy(() =>
  import('../components/brain3d/TopicNodePreview').then((m) => ({ default: m.TopicNodePreview })),
)

const DOMAIN_IDS = new Set<string>(DOMAINS.map((d) => d.id))

export function ExplorePage() {
  const ref = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const [previewSlug, setPreviewSlug] = useState('artificial-intelligence')
  const [tagsOpen, setTagsOpen] = useState(false)

  const bookmarked = useAtlasStore((s) => s.bookmarkedSlugs)
  const toggleBookmark = useAtlasStore((s) => s.toggleBookmark)
  const openAi = useAtlasStore((s) => s.openAi)

  useDocumentTitle('Explore')

  const q = params.get('q') ?? ''
  const rawDomain = params.get('domain') ?? 'all'
  const domain: DomainId | 'all' = DOMAIN_IDS.has(rawDomain) ? (rawDomain as DomainId) : 'all'
  const tag = params.get('tag')
  const rawSort = params.get('sort')
  const sort: SortMode = rawSort === 'title' || rawSort === 'year' || rawSort === 'domain' ? rawSort : 'domain'

  const tags = useMemo(() => getAllTags(TOPICS), [])
  const results = useMemo(() => filterTopics(TOPICS, { query: q, domain, tag, sort }), [q, domain, tag, sort])

  const previewTopic = TOPICS.find((t) => t.slug === previewSlug) ?? results[0] ?? TOPICS[0]

  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(params)
    if (!v || v === 'all' || (k === 'sort' && v === 'domain')) next.delete(k)
    else next.set(k, v)
    setParams(next, { replace: true })
  }

  const clearAll = () => setParams({}, { replace: true })
  const hasFilters = Boolean(q || domain !== 'all' || tag)

  return (
    <div ref={ref} className="pt-[56px] grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-56px)] bg-stage text-stage-ink">
      {/* Persistent Sticky Left Neural Index & Live 3D Formation Preview */}
      <aside className="lg:col-span-4 xl:col-span-3 bg-[#090F13] p-6 sm:p-8 lg:sticky lg:top-[56px] lg:h-[calc(100dvh-56px)] lg:overflow-y-auto flex flex-col gap-5 border-b lg:border-b-0 lg:border-r border-white/10">
        <div>
          <h1 className="font-serif text-[42px] leading-none text-stage-ink">Explore</h1>
          <p className="font-display text-[12.5px] text-stage-muted mt-2 tabular-nums">
            {results.length === TOPICS.length
              ? `${TOPICS.length} topics across seven brain regions`
              : `${results.length} of ${TOPICS.length} topics`}
          </p>
        </div>

        <div className="hidden lg:block">
          <Suspense fallback={<div className="w-full h-[210px] bg-[#0D1419] border border-white/10" />}>
            <TopicNodePreview topic={previewTopic} className="w-full h-[210px]" />
          </Suspense>
          <p className="font-display text-[12px] text-stage-muted mt-2">
            Formation: <span className="text-stage-ink">{previewTopic.title}</span>
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-col gap-0.5 border-t border-white/10 pt-4">
          <button
            type="button"
            aria-pressed={domain === 'all'}
            onClick={() => setParam('domain', null)}
            className={cn(
              'text-left px-3 py-2 font-display text-[13px] cursor-pointer transition-colors',
              domain === 'all' ? 'bg-oxide text-[#070B0E] font-medium' : 'text-stage-muted hover:text-stage-ink hover:bg-white/6',
            )}
          >
            All regions
          </button>
          {DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              aria-pressed={domain === d.id}
              onClick={() => setParam('domain', d.id)}
              className={cn(
                'text-left px-3 py-1.5 font-display text-[13px] cursor-pointer flex items-center justify-between gap-2 transition-colors',
                domain === d.id ? 'bg-oxide text-[#070B0E] font-medium' : 'text-stage-muted hover:text-stage-ink hover:bg-white/6',
              )}
            >
              <span className="flex items-center gap-2">
                <span
                  className="inline-block w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: domain === d.id ? '#070B0E' : d.accentLight }}
                  aria-hidden="true"
                />
                <span>{d.label}</span>
              </span>
              <span className="text-[11px] opacity-75 truncate">{d.regionName}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-white/10 pt-4 [&_label]:text-stage-muted [&_input]:text-stage-ink [&_input]:border-white/25 [&_input]:placeholder:text-stage-muted/50 [&_select]:text-stage-ink [&_select]:border-white/25 [&_option]:bg-[#0D1419] [&_option]:text-stage-ink">
          <QueryField value={q} onChange={(e) => setParam('q', e.target.value || null)} onClear={() => setParam('q', null)} placeholder="Filter topics" aria-label="Filter topics" />
          <SelectField
            label="Order topics"
            value={sort}
            side="top"
            onValueChange={(val) => setParam('sort', val)}
            options={[
              {
                value: 'domain',
                label: 'Brain region',
                description: 'Grouped anatomically from Frontal to Memory Stem.',
                meta: '7 lobes',
                accent: '#D97A54',
              },
              {
                value: 'year',
                label: 'Chronological',
                description: 'Ordered by foundational milestone year.',
                meta: 'timeline',
                accent: '#5AB8A4',
              },
              {
                value: 'title',
                label: 'Title (A to Z)',
                description: 'Alphabetical index across all twenty entries.',
                meta: 'a to z',
                accent: '#7EB2C4',
              },
            ]}
          />
          <NeuralPopover
            open={tagsOpen}
            onClose={() => setTagsOpen(false)}
            align="left"
            side="top"
            widthClass="w-[300px]"
            title="Concept tags"
            subtitle={tag ? tag : `${tags.length} terms`}
            trigger={
              <button
                type="button"
                aria-expanded={tagsOpen}
                aria-haspopup="dialog"
                onClick={() => setTagsOpen((v) => !v)}
                className={cn(
                  'w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2 border-b text-left font-display text-[13px] cursor-pointer transition-colors',
                  tagsOpen || tag
                    ? 'bg-[#0F1920] border-oxide-soft text-stage-ink'
                    : 'bg-[#0B1217]/80 border-white/22 text-stage-muted hover:border-white/50 hover:text-stage-ink',
                )}
              >
                <span className="flex items-center gap-2 truncate">
                  <span
                    className="inline-block w-1.5 h-1.5 rotate-45 shrink-0"
                    style={{ backgroundColor: tag ? '#EBA687' : '#5B676E' }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{tag ? `Tag: ${tag}` : 'Filter by concept tag'}</span>
                </span>
                <span className="font-mono text-[10.5px] text-stage-muted shrink-0">
                  {tagsOpen ? 'close' : 'open'}
                </span>
              </button>
            }
          >
            <div className="max-h-[220px] overflow-y-auto flex flex-col gap-0.5 pl-3 border-l border-white/15">
              {tag && (
                <button
                  type="button"
                  onClick={() => { setParam('tag', null); setTagsOpen(false) }}
                  className="text-left px-2.5 py-1.5 font-display text-[12.5px] text-oxide-soft hover:bg-white/6 cursor-pointer"
                >
                  Clear active tag ({tag})
                </button>
              )}
              {tags.map((t) => {
                const active = tag === t
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => { setParam('tag', active ? null : t); setTagsOpen(false) }}
                    className={cn(
                      'text-left px-2.5 py-1.5 font-display text-[12.5px] cursor-pointer transition-colors flex items-center justify-between',
                      active ? 'bg-white/[0.08] text-oxide-soft font-medium' : 'text-stage-muted hover:text-stage-ink hover:bg-white/[0.04]',
                    )}
                  >
                    <span>{t}</span>
                    {active && <span className="inline-block w-1.5 h-1.5 rotate-45 bg-oxide-soft" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
          </NeuralPopover>
          {hasFilters && (
            <button type="button" onClick={clearAll} className="self-start font-display text-[12px] text-stage-ink underline underline-offset-4 cursor-pointer">
              Reset filters
            </button>
          )}
        </div>
      </aside>

      {/* Right Alternating Full-Bleed Specimen Bands */}
      <div className="lg:col-span-8 xl:col-span-9 flex flex-col">
        {results.length === 0 ? (
          <div className="p-12 bg-stage flex-1">
            <EmptyPanel
              title="No matching topics"
              description="Adjust your search, brain region, or concept tag."
              action={<button type="button" onClick={clearAll} className="font-display text-[14px] text-oxide-soft underline underline-offset-4 cursor-pointer">Clear all filters</button>}
            />
          </div>
        ) : (
          results.map((topic, idx) => {
            const d = DOMAIN_MAP[topic.domain]
            const isSaved = bookmarked.includes(topic.slug)
            const reverse = idx % 2 === 1
            return (
              <article
                key={topic.slug}
                onMouseEnter={() => setPreviewSlug(topic.slug)}
                className={cn(
                  idx % 2 === 0 ? 'bg-[#0B1116]' : 'bg-[#0E161C]',
                  'px-6 sm:px-10 lg:px-12 py-10 lg:py-12 border-b border-white/10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-center transition-colors hover:bg-[#111B22]',
                )}
              >
                <div className={cn('xl:col-span-7 flex flex-col gap-3', reverse && 'xl:order-2')}>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[12.5px] font-medium" style={{ color: d.accentLight }}>
                      {d.label}, {topic.regionLabel}
                    </span>
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      aria-label={isSaved ? `Remove ${topic.title} from saved` : `Save ${topic.title}`}
                      onClick={() => toggleBookmark(topic.slug)}
                      className="cursor-pointer text-stage-muted hover:text-oxide-soft"
                    >
                      <BookmarkIcon filled={isSaved} className="w-4 h-4" />
                    </button>
                  </div>

                  <h2 className="font-serif text-[clamp(2.3rem,4.1vw,3.7rem)] leading-[0.95] tracking-[-0.02em] text-stage-ink">
                    <Link to={`/topic/${topic.slug}`} className="hover:text-oxide-soft transition-colors">
                      {topic.title}
                    </Link>
                  </h2>

                  <p className="text-[15px] leading-[1.64] text-stage-muted max-w-[54ch]">
                    {topic.summary}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 pt-2 font-display text-[13px]">
                    <Link
                      to={`/topic/${topic.slug}`}
                      className="px-4 py-2 bg-oxide text-[#070B0E] font-medium hover:bg-oxide-hover transition-colors"
                    >
                      Read topic
                    </Link>
                    <Link to={`/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-ink underline underline-offset-4 hover:text-oxide-soft">
                      Focus in 3D
                    </Link>
                    <Link to={`/universe?mode=2d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">
                      2D map
                    </Link>
                    <button
                      type="button"
                      onClick={() => openAi(`Explain ${topic.title} simply`)}
                      className="inline-flex items-center gap-1.5 cursor-pointer text-oxide-soft hover:text-stage-ink"
                    >
                      <ChatIcon className="w-3.5 h-3.5" />
                      <span>Ask AI</span>
                    </button>
                  </div>
                </div>

                <div className={cn('xl:col-span-5', reverse && 'xl:order-1')}>
                  <Link to={`/topic/${topic.slug}`} className="block">
                    <SpecimenPlate motif={topic.motif} />
                  </Link>
                </div>
              </article>
            )
          })
        )}
      </div>
    </div>
  )
}
