import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOPICS } from '../../data/topics'
import { DOMAIN_MAP } from '../../data/domains'
import { filterTopics } from '../../lib/search'
import { cn } from '../../lib/cn'
import { useAtlasStore } from '../../store/useAtlasStore'
import { Overlay } from '../primitives/Overlay'
import { SearchIcon } from '../primitives/Icons'

const ROUTES = [
  { title: 'Discover', meta: 'Neural universe scroll tour', path: '/' },
  { title: '3D Brain', meta: 'Explore seven brain regions in 3D', path: '/universe?mode=3d' },
  { title: '2D Map', meta: 'Synchronized neural network graph', path: '/universe?mode=2d' },
  { title: 'Explore', meta: 'All twenty curated knowledge entries', path: '/explore' },
  { title: 'Knowledge Paths', meta: 'Cross-region learning sequences', path: '/paths' },
  { title: 'Collections', meta: 'Saved topics and study sets', path: '/collections' },
  { title: 'Search', meta: 'Search topics, authors, and citations', path: '/search' },
  { title: 'Account', meta: 'Local browser profile', path: '/auth' },
]

function PaletteBody({ onSelect }: { onSelect: (path: string) => void }) {
  const [query, setQuery] = useState('')
  const [idx, setIdx] = useState(0)

  const topicHits = useMemo(() => filterTopics(TOPICS, { query, domain: 'all', tag: null, sort: 'domain' }).slice(0, 7), [query])
  const routeHits = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? ROUTES.filter((r) => `${r.title} ${r.meta}`.toLowerCase().includes(q)) : ROUTES
  }, [query])

  const items = useMemo(
    () => [
      ...topicHits.map((t) => ({ key: `t-${t.slug}`, title: t.title, meta: `${DOMAIN_MAP[t.domain].label}, ${DOMAIN_MAP[t.domain].regionName}`, tag: 'Topic', path: `/topic/${t.slug}` })),
      ...routeHits.map((r) => ({ key: `r-${r.path}`, title: r.title, meta: r.meta, tag: 'Page', path: r.path })),
    ],
    [topicHits, routeHits],
  )
  const safeIdx = items.length > 0 ? Math.min(idx, items.length - 1) : 0

  return (
    <>
        <div className="px-6 py-4 border-b border-white/12">
          <div className="relative flex items-center">
            <SearchIcon className="w-4 h-4 text-stage-muted absolute left-0 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setIdx(0) }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((p) => (items.length ? (p + 1) % items.length : 0)) }
                else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((p) => (items.length ? (p - 1 + items.length) % items.length : 0)) }
                else if (e.key === 'Enter' && items[safeIdx]) { e.preventDefault(); onSelect(items[safeIdx].path) }
              }}
              placeholder="AI, Topology, Epistemology, Memory..."
              aria-label="Quick search input"
              className="w-full min-h-[44px] bg-transparent pl-7 pr-2 text-[18px] font-serif text-stage-ink placeholder:text-stage-muted/60 focus-visible:outline-none"
            />
          </div>
        </div>

        <div role="listbox" aria-label="Quick jump results" className="py-2">
          {items.length === 0 ? (
          <p className="px-6 py-10 text-center text-[14px] text-stage-muted">No matching topics or pages.</p>
          ) : (
            items.map((item, i) => (
              <button
                key={item.key}
                type="button"
                role="option"
                aria-selected={i === safeIdx}
                onMouseEnter={() => setIdx(i)}
                onClick={() => onSelect(item.path)}
                className={cn('w-full flex items-baseline justify-between gap-4 px-6 py-3 text-left min-h-[50px] cursor-pointer transition-colors', i === safeIdx ? 'bg-stage-elevated text-stage-ink' : 'text-stage-muted hover:bg-white/6')}
              >
                <div className="min-w-0">
                  <p className="font-display text-[14.5px] text-stage-ink truncate">{item.title}</p>
                  <p className="text-[12px] text-stage-muted truncate">{item.meta}</p>
                </div>
                <span className="font-display text-[11.5px] text-stage-muted shrink-0">{item.tag}</span>
              </button>
            ))
          )}
        </div>
      </>
      )
}

      export function QuickSearchOverlay() {
  const open = useAtlasStore((s) => s.isCommandOpen)
  const close = useAtlasStore((s) => s.closeCommand)
  const toggle = useAtlasStore((s) => s.toggleCommand)
      const navigate = useNavigate()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {e.preventDefault(); toggle() }
      else if (e.key === '/' && !open) {
        const tag = (e.target as HTMLElement | null)?.tagName
      if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {e.preventDefault(); toggle() }
      }
    }
      window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, toggle])

      return (
        <Overlay open={open} onClose={close} title="Quick search" description="Jump to a topic, region, or page.">
          {open && <PaletteBody onSelect={(path) => { close(); navigate(path) }} />}
        </Overlay>
        )
}
