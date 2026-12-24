import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { DOMAIN_MAP } from '../data/domains'
import { getTopicBySlug } from '../data/topics'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { cn } from '../lib/cn'
import { ActionButton } from '../components/primitives/Action'
import { EmptyPanel } from '../components/primitives/StatusFeedback'
import { BookmarkIcon, CloseIcon, DownloadIcon, PlusIcon, TrashIcon } from '../components/primitives/Icons'

type Tab = 'saved' | 'collections' | 'history'

export function CollectionsPage() {
  const ref = useRef<HTMLDivElement>(null)
  const [tab, setTab] = useState<Tab>('saved')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const bookmarkedSlugs = useAtlasStore((s) => s.bookmarkedSlugs)
  const recentSlugs = useAtlasStore((s) => s.recentSlugs)
  const collections = useAtlasStore((s) => s.collections)
  const toggleBookmark = useAtlasStore((s) => s.toggleBookmark)
  const createCollection = useAtlasStore((s) => s.createCollection)
  const updateCollection = useAtlasStore((s) => s.updateCollection)
  const deleteCollection = useAtlasStore((s) => s.deleteCollection)
  const toggleTopicInCollection = useAtlasStore((s) => s.toggleTopicInCollection)

  useDocumentTitle('Collections')
  useGsapReveal(ref, [])

  const savedTopics = bookmarkedSlugs.map((s) => getTopicBySlug(s)).filter((t): t is NonNullable<typeof t> => Boolean(t))
  const recentTopics = recentSlugs.map((s) => getTopicBySlug(s)).filter((t): t is NonNullable<typeof t> => Boolean(t))

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Enter a study set title of at least 2 characters.')
      return
    }
    if (editingId) {
      updateCollection(editingId, name, note)
      setFeedback(`Updated "${name.trim()}".`)
      setEditingId(null)
    } else {
      const created = createCollection(name, note)
      setFeedback(`Created "${created.name}".`)
      setTab('collections')
    }
    setName('')
    setNote('')
    setError('')
  }

  const handleExport = () => {
    const payload = { exportedAt: new Date().toISOString(), savedTopics: bookmarkedSlugs, collections }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'atlas-zero-collections.json'
    a.click()
    URL.revokeObjectURL(url)
    setFeedback('Downloaded atlas-zero-collections.json.')
  }

  return (
    <div ref={ref} className="pt-[56px] grid grid-cols-1 lg:grid-cols-12 min-h-[calc(100dvh-56px)] bg-stage text-stage-ink">
      <aside className="lg:col-span-4 bg-[#090F13] p-8 sm:p-10 lg:p-12 flex flex-col justify-between gap-10 border-b lg:border-b-0 lg:border-r border-white/10">
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="font-serif font-normal text-[clamp(2.6rem,4.5vw,3.8rem)] leading-none">
              Collections
            </h1>
            <p className="font-display text-[13px] text-stage-muted mt-3 tabular-nums">
              {savedTopics.length} saved, {collections.length} study sets, {recentTopics.length} visited
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5 pt-6 border-t border-white/12">
            <h2 className="font-serif text-[26px] leading-none text-stage-ink">
              {editingId ? 'Edit study set' : 'New study set'}
            </h2>
            <label className="flex flex-col gap-1">
              <span className="font-display text-[12px] text-stage-muted">Title</span>
              <input
                value={name}
                onChange={(e) => { setName(e.target.value); if (error) setError(''); if (feedback) setFeedback('') }}
                placeholder="Minds and machines"
                className="bg-transparent border-0 border-b border-white/25 focus-visible:border-oxide-soft focus-visible:outline-none py-2 text-[15px] text-stage-ink placeholder:text-stage-muted/50"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-display text-[12px] text-stage-muted">Note</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Framing question or theme"
                rows={2}
                className="bg-transparent border-0 border-b border-white/25 focus-visible:border-oxide-soft focus-visible:outline-none py-2 text-[14.5px] text-stage-ink placeholder:text-stage-muted/50 resize-y"
              />
            </label>
            {error && <p role="alert" className="text-[12.5px] text-danger">{error}</p>}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button type="submit" className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-oxide hover:bg-oxide-hover text-[#070B0E] font-display text-[13px] font-medium cursor-pointer">
                <PlusIcon className="w-3.5 h-3.5" />
                <span>{editingId ? 'Save changes' : 'Create set'}</span>
              </button>
              {editingId && (
                <button type="button" onClick={() => { setEditingId(null); setName(''); setNote(''); setError('') }} className="font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer">
                  Cancel
                </button>
              )}
            </div>
            {feedback && <p role="status" className="text-[12.5px] text-oxide-soft">{feedback}</p>}
          </form>
        </div>

        {(savedTopics.length > 0 || collections.length > 0) && (
          <ActionButton tone="outline" size="sm" onClick={handleExport} className="self-start">
            <DownloadIcon className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </ActionButton>
        )}
      </aside>

      <section className="lg:col-span-8 bg-stage p-8 sm:p-12">
        <div role="tablist" aria-label="Collection tabs" className="flex items-center gap-8 border-b border-white/12 pb-1 mb-10 overflow-x-auto">
          {([
            { id: 'saved', label: `Saved (${savedTopics.length})` },
            { id: 'collections', label: `Study sets (${collections.length})` },
            { id: 'history', label: `Recent visits (${recentTopics.length})` },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              data-active={tab === item.id ? 'true' : 'false'}
              onClick={() => setTab(item.id)}
              className={cn(
                'arch-link min-h-[40px] pb-2 font-display text-[14px] whitespace-nowrap cursor-pointer tabular-nums',
                tab === item.id ? 'text-stage-ink font-medium' : 'text-stage-muted hover:text-stage-ink',
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'saved' && (savedTopics.length === 0 ? (
          <EmptyPanel
            title="No saved topics yet"
            description="Select any node inside the 3D brain or 2D map, or from Explore, and click Save to keep it here."
            action={<Link to="/universe?mode=3d" className="inline-block px-5 py-2.5 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover">Open 3D Brain</Link>}
            className="border-t-0 pt-2"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {savedTopics.map((topic) => (
              <article key={topic.slug} className="bg-[#0D1419] border border-white/12 p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="font-display text-[12px] font-medium" style={{ color: DOMAIN_MAP[topic.domain].accentLight }}>{DOMAIN_MAP[topic.domain].label}</p>
                  <Link to={`/topic/${topic.slug}`} className="font-serif text-[30px] leading-tight text-stage-ink hover:text-oxide-soft mt-1 block">{topic.title}</Link>
                  <p className="text-[13.5px] text-stage-muted mt-2">{topic.summary}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 font-display text-[12.5px]">
                  <div className="flex gap-4">
                    <Link to={`/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">3D</Link>
                    <Link to={`/universe?mode=2d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">2D map</Link>
                  </div>
                  <button type="button" onClick={() => toggleBookmark(topic.slug)} className="inline-flex items-center gap-1.5 text-oxide-soft hover:text-stage-ink cursor-pointer">
                    <BookmarkIcon filled className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        ))}

        {tab === 'collections' && (collections.length === 0 ? (
          <EmptyPanel
            title="No study sets yet"
            description="Create a study set on the left desk, then add topics from any page or from the 3D inspector."
            className="border-t-0 pt-2"
          />
        ) : (
          <div className="grid grid-cols-1 gap-5">
            {collections.map((col) => (
              <article key={col.id} className="bg-[#0D1419] border border-white/12 p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-[30px] leading-none text-stage-ink">{col.name}</h3>
                    <p className="font-display text-[12px] text-stage-muted mt-2 tabular-nums">
                      {col.topicSlugs.length} {col.topicSlugs.length === 1 ? 'topic' : 'topics'}, created {col.createdAt}
                    </p>
                    {col.note && <p className="text-[14.5px] text-slate mt-2.5">{col.note}</p>}
                  </div>
                  <div className="flex items-center gap-4">
                    <button type="button" onClick={() => { setEditingId(col.id); setName(col.name); setNote(col.note); setError('') }} className="font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer">Edit</button>
                    <button type="button" aria-label={`Delete ${col.name}`} onClick={() => deleteCollection(col.id)} className="text-stage-muted hover:text-danger cursor-pointer"><TrashIcon className="w-4 h-4" /></button>
                  </div>
                </div>
                {col.topicSlugs.length > 0 && (
                  <ul className="border-t border-white/10">
                    {col.topicSlugs.map((slug) => {
                      const t = getTopicBySlug(slug)
                      if (!t) return null
                      return (
                        <li key={slug} className="flex items-center justify-between gap-3 py-2.5 border-b border-white/8 last:border-b-0">
                          <Link to={`/topic/${t.slug}`} className="text-[14.5px] text-stage-ink hover:text-oxide-soft">{t.title}</Link>
                          <button type="button" onClick={() => toggleTopicInCollection(col.id, slug)} aria-label={`Remove ${t.title}`} className="text-stage-muted hover:text-stage-ink cursor-pointer p-1"><CloseIcon className="w-3.5 h-3.5" /></button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </article>
            ))}
          </div>
        ))}

        {tab === 'history' && (recentTopics.length === 0 ? (
          <EmptyPanel
            title="No recent visits"
            description="Topics you read appear chronologically here."
            action={<Link to="/explore" className="inline-block px-5 py-2.5 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover">Open Explore</Link>}
            className="border-t-0 pt-2"
          />
        ) : (
          <div className="border-t border-white/12">
            {recentTopics.map((topic) => (
              <Link key={topic.slug} to={`/topic/${topic.slug}`} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 py-5 border-b border-white/10 hover:text-oxide-soft transition-colors group">
                <span className="font-serif text-[30px] leading-none text-stage-ink group-hover:text-oxide-soft">{topic.title}</span>
                <span className="font-display text-[12.5px] font-medium" style={{ color: DOMAIN_MAP[topic.domain].accentLight }}>{DOMAIN_MAP[topic.domain].label}</span>
              </Link>
            ))}
          </div>
        ))}
      </section>
    </div>
  )
}
