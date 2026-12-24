import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { TOPICS, getTopicBySlug } from '../../data/topics'
import { DOMAIN_MAP } from '../../data/domains'
import { filterTopics } from '../../lib/search'
import { cn } from '../../lib/cn'
import { useAtlasStore } from '../../store/useAtlasStore'
import { Overlay } from '../primitives/Overlay'
import { SearchIcon } from '../primitives/Icons'

const ROUTES = [
  { title: 'Discover', meta: 'Neural universe scroll tour', path: '/', accent: '#EBA687' },
  { title: '3D Brain', meta: 'Explore seven brain regions in 3D', path: '/universe?mode=3d', accent: '#5AB8A4' },
  { title: '2D Map', meta: 'Synchronized neural network graph', path: '/universe?mode=2d', accent: '#7EB2C4' },
  { title: 'Explore', meta: 'All twenty curated knowledge entries', path: '/explore', accent: '#D8C39E' },
  { title: 'Knowledge Paths', meta: 'Cross-region learning sequences', path: '/paths', accent: '#CBB078' },
  { title: 'Collections', meta: 'Saved topics and study sets', path: '/collections', accent: '#CF6E57' },
  { title: 'Search', meta: 'Search topics, authors, and citations', path: '/search', accent: '#8CA397' },
  { title: 'Account', meta: 'Local browser profile', path: '/auth', accent: '#8F9AA1' },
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
      ...topicHits.map((t) => {
        const d = DOMAIN_MAP[t.domain]
        const connectedTitles = t.connections
          .slice(0, 3)
          .map((slug) => getTopicBySlug(slug)?.title)
          .filter((x): x is string => Boolean(x))
        return {
          key: `t-${t.slug}`,
          title: t.title,
          meta: `${d.label}, ${d.regionName}`,
          tag: 'Topic',
          path: `/topic/${t.slug}`,
          accent: d.accentLight,
          links: connectedTitles,
        }
      }),
      ...routeHits.map((r) => ({
        key: `r-${r.path}`,
        title: r.title,
        meta: r.meta,
        tag: 'Route',
        path: r.path,
        accent: r.accent,
        links: [] as string[],
      })),
    ],
    [topicHits, routeHits],
  )
  const safeIdx = items.length > 0 ? Math.min(idx, items.length - 1) : 0

  return (
    <>
        <div className="px-6 py-4 border-b border-white/12 bg-[#090F13]">
          <div className="relative flex items-center">
            <SearchIcon className="w-4 h-4 text-oxide-soft absolute left-0 pointer-events-none" />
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
              className="w-full min-h-[44px] bg-transparent pl-7 pr-2 text-[20px] font-serif text-stage-ink placeholder:text-stage-muted/55 focus-visible:outline-none [&::-webkit-search-cancel-button]:hidden"
            />
          </div>
        </div>

      {/* Neural suggestion listbox with vertical synaptic spine */}
      <div role="listbox" aria-label="Quick jump results" className="relative py-2 pl-6 pr-3 max-h-[58dvh] overflow-y-auto">
          <span
            aria-hidden="true"
            className="absolute left-[18px] top-3 bottom-3 w-px bg-gradient-to-b from-white/5 via-white/22 to-white/5"
          />
          {items.length === 0 ? (
            <p className="px-4 py-10 text-center text-[14px] text-stage-muted">No matching topics or routes.</p>
          ) : (
            items.map((item, i) => {
              const active = i === safeIdx
              return (
                <button
                  key={item.key}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onMouseEnter={() => setIdx(i)}
                  onClick={() => onSelect(item.path)}
                  className={cn(
                    'relative w-full flex flex-col gap-0.5 pl-4 pr-3 py-2.5 text-left min-h-[50px] cursor-pointer transition-colors',
                    active ? 'bg-white/[0.06]' : 'hover:bg-white/[0.035]',
                  )}
                >
                    <span
                      aria-hidden="true"
                      className="absolute left-[-6px] top-[20px] h-px transition-all duration-200"
                      style={{
                        width: active ? '14px' : '8px',
                        backgroundColor: active ? item.accent : 'rgba(237,234,225,0.2)',
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="absolute left-[-9px] top-[17.5px] w-[5.5px] h-[5.5px] transition-transform duration-200"
                      style={{
                        backgroundColor: active ? item.accent : '#0E161C',
                        border: `1.25px solid ${active ? item.accent : 'rgba(237,234,225,0.34)'}`,
                        transform: active ? 'rotate(45deg) scale(1.15)' : 'rotate(45deg)',
                      }}
                    />

                    <div className="flex items-baseline justify-between gap-4">
                      <p className={cn('font-display text-[14px] truncate', active ? 'text-stage-ink font-medium' : 'text-stage-ink/85')}>
                        {item.title}
                      </p>
                      <span
                        className="font-mono text-[10.5px] shrink-0"
                        style={{ color: active ? item.accent : '#8F9AA1' }}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <p className="text-[12px] text-stage-muted truncate">{item.meta}</p>
                    {active && item.links.length > 0 && (
                      <p className="font-mono text-[10.5px] text-stage-muted/85 pt-0.5 truncate">
                        links: {item.links.join(', ')}
                      </p>
                    )}
                </button>
      )
          })
        )}
    </div >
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
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); toggle() }
        else if (e.key === '/' && !open) {
          const tag = (e.target as HTMLElement | null)?.tagName
          if (tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') { e.preventDefault(); toggle() }
        }
      }
      window.addEventListener('keydown', onKey)
      return () => window.removeEventListener('keydown', onKey)
    }, [open, toggle])

    return (
      <Overlay open={open} onClose={close} title="Quick search" description="Jump to a brain region, topic, or route.">
        {open && <PaletteBody onSelect={(path) => { close(); navigate(path) }} />}
      </Overlay>
    )
  }
