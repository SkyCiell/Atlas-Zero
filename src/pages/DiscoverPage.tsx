import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DOMAINS, DOMAIN_MAP } from '../data/domains'
import { TOPICS, getConnectedTopics, getTopicBySlug } from '../data/topics'
import type { DomainId, NeuralViewPreset } from '../data/types'
import { audioEngine } from '../lib/audioEngine'
import { isSpeechSynthesisSupported, speakText, stopSpeech } from '../lib/voice'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { ChatIcon, CloseIcon, PlayIcon, StopIcon } from '../components/primitives/Icons'

const BrainCanvas = lazy(() =>
  import('../components/brain3d/BrainCanvas').then((m) => ({ default: m.BrainCanvas })),
)

const CHAPTERS: Array<{
  id: string
  railLabel: string
  align: 'hero' | 'tl' | 'br' | 'bl' | 'finale'
  title: string
  body: string
  domains?: DomainId[]
}> = [
  {
    id: 'overview',
    railLabel: 'Brain',
    align: 'hero',
    title: 'Knowledge shaped like a living mind.',
    body: 'Twenty curated ideas arranged inside a bilateral neural structure. Every pathway traces a real connection across seven regions of thought.',
  },
  {
    id: 'frontal',
    railLabel: 'Technology',
    align: 'br',
    title: 'Frontal Lobe',
    domains: ['technology'],
    body: 'Anterior prefrontal circuits carry executive systems: artificial intelligence, machine learning, robotics, and formal computer science.',
  },
  {
    id: 'crown',
    railLabel: 'Science & Philosophy',
    align: 'bl',
    title: 'Crown & Callosal Core',
    domains: ['science', 'philosophy'],
    body: 'Dorsal parietal pathways unite astronomy, physics, biology, and chemistry above the medial bridge holding epistemology and ethics.',
  },
  {
    id: 'posterior',
    railLabel: 'Psychology & Beyond',
    align: 'tl',
    title: 'Temporal, Visual & Memory',
    domains: ['psychology', 'mathematics', 'art', 'history'],
    body: 'Lateral temporal perception and memory link back toward information theory, topology, visual composition, and historical archives.',
  },
  {
    id: 'synthesis',
    railLabel: 'Explore',
    align: 'finale',
    title: 'Orbit the universe or inspect its graph.',
    body: 'Step into full free-camera exploration, switch to the synchronized 2D neural map, or ask Atlas AI to trace connections between any two regions.',
  },
]

export function DiscoverPage() {
  const navigate = useNavigate()
  const reducedMotion = useReducedMotion()
  const sectionRefs = useRef<Array<HTMLElement | null>>([])

  const [tourMode, setTourMode] = useState<'tour' | 'orbit'>('tour')
  const [scrollProgress, setScrollProgress] = useState(0)
  const [hudHidden, setHudHidden] = useState(false)
  const [activeSlug, setActiveSlug] = useState<string | null>(null)
  const [activeRegion, setActiveRegion] = useState<DomainId | 'all'>('all')
  const [orbitPreset, setOrbitPreset] = useState<NeuralViewPreset>('overview')
  const [speakingChapter, setSpeakingChapter] = useState<string | null>(null)

  const setStoreSlug = useAtlasStore((s) => s.setSelectedSlug)
  const setStoreDomain = useAtlasStore((s) => s.setActiveDomain)
  const setStoreMode = useAtlasStore((s) => s.setExplorationMode)
  const aiHighlightSlugs = useAtlasStore((s) => s.aiHighlightSlugs)
  const openAi = useAtlasStore((s) => s.openAi)
  const bookmarked = useAtlasStore((s) => s.bookmarkedSlugs)
  const toggleBookmark = useAtlasStore((s) => s.toggleBookmark)
  const audioVoiceVolume = useAtlasStore((s) => s.audioVoiceVolume)
  const audioVoiceName = useAtlasStore((s) => s.audioVoiceName)
  const ttsSupported = isSpeechSynthesisSupported()

  useDocumentTitle('Discover')
  useEffect(() => () => stopSpeech(), [])

  const getChapterCenter = useCallback((idx: number) => {
    const el = sectionRefs.current[idx]
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
    if (!el || idx === 0) return 0
    if (idx === CHAPTERS.length - 1) return maxScroll
    return Math.max(0, Math.min(maxScroll, el.offsetTop + (el.offsetHeight - window.innerHeight) * 0.5))
  }, [])

  const goToChapter = useCallback(
    (idx: number) => {
      if (tourMode === 'orbit') setTourMode('tour')
      audioEngine.playNavigateCue()
      window.scrollTo({ top: getChapterCenter(idx), behavior: reducedMotion ? 'auto' : 'smooth' })
    },
    [getChapterCenter, reducedMotion, tourMode],
  )

  useEffect(() => {
    if (tourMode !== 'tour') return
    const onScroll = () => {
      const sy = window.scrollY
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const p = Math.max(0, Math.min(1, sy / maxScroll))
      setScrollProgress(p)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [tourMode])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key.toLowerCase() === 'o') {
        setTourMode((m) => (m === 'tour' ? 'orbit' : 'tour'))
      } else if (e.key.toLowerCase() === 'h') {
        setHudHidden((h) => !h)
      } else if (e.key === 'Escape') {
        if (activeSlug) setActiveSlug(null)
        else if (tourMode === 'orbit') setTourMode('tour')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeSlug, tourMode])

  const openUniverse = (mode: '3d' | '2d', slug?: string, domain?: DomainId) => {
    setStoreMode(mode)
    if (slug) setStoreSlug(slug)
    setStoreDomain(domain ?? 'all')
    const p = new URLSearchParams({ mode })
    if (slug) p.set('topic', slug)
    if (domain) p.set('domain', domain)
    navigate(`/universe?${p.toString()}`)
  }

  const toggleNarrate = (id: string, text: string) => {
    if (!ttsSupported) return
    if (speakingChapter === id) {
      stopSpeech()
      setSpeakingChapter(null)
      return
    }
    setSpeakingChapter(id)
    speakText(text, {
      volume: audioVoiceVolume,
      voiceName: audioVoiceName,
      onEnd: () => setSpeakingChapter(null),
      onError: () => setSpeakingChapter(null),
    })
  }

  const activeTopic = activeSlug ? getTopicBySlug(activeSlug) ?? null : null
  const activeSaved = activeTopic ? bookmarked.includes(activeTopic.slug) : false
  const related = activeTopic ? getConnectedTopics(activeTopic) : []
  const segCount = CHAPTERS.length - 1
  const nearest = Math.round(scrollProgress * segCount)

  return (
    <div className="relative w-full bg-stage text-stage-ink">
      {/* Persistent full-bleed procedural Human Brain Universe */}
      <div className="fixed inset-0 z-0">
        <Suspense fallback={<div className="w-full h-full bg-stage" />}>
          <BrainCanvas
            selectedSlug={activeSlug}
            activeDomain={activeRegion}
            viewPreset={orbitPreset}
            aiHighlightSlugs={aiHighlightSlugs}
            showLabels={!hudHidden && tourMode === 'orbit'}
            interactive={tourMode === 'orbit'}
            scrollProgress={tourMode === 'tour' ? scrollProgress : undefined}
            reducedMotion={reducedMotion}
            onSelectTopic={(slug) => {
              audioEngine.playSelectCue()
              setActiveSlug(slug)
              setStoreSlug(slug)
              setOrbitPreset('focus')
            }}
            onSwitchTo2D={() => openUniverse('2d')}
          />
        </Suspense>
      </div>

      {/* Subtle directional gradient strictly behind hero typography on wide viewports */}
      {tourMode === 'tour' && scrollProgress < 0.22 && (
        <div
          aria-hidden="true"
          className="fixed inset-y-0 left-0 w-[48vw] max-w-[640px] z-10 pointer-events-none hidden lg:block"
          style={{
            background: 'linear-gradient(to right, rgba(7,11,14,0.92) 0%, rgba(7,11,14,0.58) 58%, rgba(7,11,14,0) 100%)',
          }}
        />
      )}

      {/* Right-edge scroll progress rail */}
      {!hudHidden && tourMode === 'tour' && (
        <nav aria-label="Brain tour stops" className="fixed right-5 md:right-7 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-end gap-3.5">
          {CHAPTERS.map((ch, idx) => {
            const active = nearest === idx
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => goToChapter(idx)}
                aria-label={`Jump to ${ch.railLabel}`}
                aria-current={active ? 'step' : undefined}
                className="group flex items-center gap-3 cursor-pointer py-0.5"
              >
                <span className={cn('font-display text-[12px] transition-opacity whitespace-nowrap', active ? 'text-stage-ink font-medium opacity-100' : 'text-stage-muted opacity-0 group-hover:opacity-100')}>
                  {ch.railLabel}
                </span>
                <span className={cn('inline-block h-px transition-all duration-300', active ? 'w-8 bg-oxide-soft' : 'w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/70')} />
              </button>
            )
          })}
        </nav>
      )}

      {/* Minimal orbit mode toggle bottom-left */}
      {!hudHidden && (
        <div className="fixed bottom-20 md:bottom-6 left-5 sm:left-8 z-30 flex items-center gap-5 font-display text-[12px]">
          <button
            type="button"
            onClick={() => setTourMode((m) => (m === 'tour' ? 'orbit' : 'tour'))}
            className={cn(
              'cursor-pointer border-b pb-0.5 transition-colors',
              tourMode === 'orbit' ? 'text-oxide-soft border-oxide-soft' : 'text-stage-ink border-white/35 hover:border-oxide-soft',
            )}
          >
            {tourMode === 'orbit' ? 'Return to scroll tour' : 'Orbit brain freely'}
          </button>
          {tourMode === 'orbit' && (
            <button
              type="button"
              onClick={() => {
                setActiveRegion('all')
                setActiveSlug(null)
                setOrbitPreset('overview')
              }}
              className="text-stage-muted hover:text-stage-ink cursor-pointer"
            >
              Reset view
            </button>
          )}
        </div>
      )}

      {/* Asymmetric scroll chapters over the living brain */}
      {tourMode === 'tour' && !hudHidden && (
        <div className="relative z-20 pointer-events-none">
          {CHAPTERS.map((chapter, idx) => {
            const dist = Math.abs(scrollProgress * segCount - idx)
            const vis = idx === 0 ? Math.max(0.05, 1 - scrollProgress * 4.2) : Math.max(0.05, Math.min(1, 1 - Math.max(0, dist - 0.2) * 1.9))
            const dy = Math.max(-16, Math.min(16, (scrollProgress * segCount - idx) * -14))
            const regionTopics = chapter.domains ? TOPICS.filter((t) => chapter.domains!.includes(t.domain)) : []

            if (chapter.align === 'hero') {
              return (
                <section
                  key={chapter.id}
                  ref={(el) => { sectionRefs.current[idx] = el }}
                  className="min-h-[100dvh] flex items-center atlas-container pt-24 pb-28"
                >
                  <div className="pointer-events-auto max-w-[440px] flex flex-col gap-6" style={{ opacity: vis }}>
                    <h1 className="font-serif font-normal text-stage-ink leading-[0.89] tracking-[-0.03em] text-[clamp(3.1rem,5.9vw,5.4rem)]">
                      {chapter.title}
                    </h1>
                    <p className="text-[15.5px] leading-[1.64] text-stage-muted max-w-[40ch]">
                      {chapter.body}
                    </p>

                    {/* Direct live brain region portals */}
                    <div className="border-t border-white/14 grid grid-cols-2 gap-x-6">
                      {DOMAINS.map((dom) => (
                        <button
                          key={dom.id}
                          type="button"
                          onClick={() => openUniverse('3d', undefined, dom.id)}
                          className="group flex items-center justify-between gap-2 py-2.5 border-b border-white/10 text-left cursor-pointer hover:border-oxide-soft transition-colors"
                        >
                          <span className="font-display text-[13.5px] text-stage-ink group-hover:text-oxide-soft transition-colors">
                            {dom.label}
                          </span>
                          <span
                            className="inline-block w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: dom.accentLight }}
                            aria-hidden="true"
                          />
                        </button>
                      ))}
                      <Link
                        to="/explore"
                        className="group flex items-center justify-between gap-2 py-2.5 border-b border-white/10 text-left hover:border-oxide-soft transition-colors"
                      >
                        <span className="font-display text-[13.5px] text-stage-muted group-hover:text-stage-ink transition-colors">
                          All 20 topics
                        </span>
                        <span className="font-mono text-[11px] text-stage-muted group-hover:text-oxide-soft">Index</span>
                      </Link>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => openUniverse('3d')}
                        className="px-5 py-3 bg-oxide hover:bg-oxide-hover text-[#070B0E] font-display text-[13.5px] font-medium cursor-pointer transition-colors"
                      >
                        Enter 3D Brain
                      </button>
                      <button
                        type="button"
                        onClick={() => openAi('Give me a guided tour across the seven brain regions')}
                        className="inline-flex items-center gap-2 px-4 py-3 bg-[#0D1419]/90 hover:bg-stage-elevated border border-white/20 text-stage-ink font-display text-[13.5px] cursor-pointer transition-colors"
                      >
                        <ChatIcon className="w-3.5 h-3.5 text-oxide-soft" />
                        <span>Ask Atlas AI</span>
                      </button>
                    </div>
                  </div>
                </section>
              )
            }

            if (chapter.align === 'finale') {
              return (
                <section
                  key={chapter.id}
                  ref={(el) => { sectionRefs.current[idx] = el }}
                  className="min-h-[92dvh] flex items-end atlas-container pb-32 pt-24"
                >
                  <article
                    className="pointer-events-auto max-w-[520px] bg-[#0B1216]/94 border border-white/14 border-t border-t-oxide p-7 sm:p-9"
                    style={{ opacity: vis, transform: `translateY(${dy}px)` }}
                  >
                    <h2 className="font-serif text-[clamp(2.2rem,4vw,3.3rem)] leading-[1.02] text-stage-ink">{chapter.title}</h2>
                    <p className="text-[14.5px] leading-[1.65] text-stage-muted mt-3.5">{chapter.body}</p>
                    <div className="mt-7 flex flex-wrap items-center gap-4">
                      <button type="button" onClick={() => openUniverse('3d')} className="px-4 py-2.5 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover cursor-pointer">
                        Open 3D Brain
                      </button>
                      <button type="button" onClick={() => openUniverse('2d')} className="px-4 py-2.5 border border-white/25 text-stage-ink font-display text-[13px] hover:border-oxide-soft cursor-pointer">
                        2D Neural Map
                      </button>
                      <Link to="/explore" className="font-display text-[13px] text-stage-muted hover:text-stage-ink underline underline-offset-4">
                        Browse index
                      </Link>
                    </div>
                  </article>
                </section>
              )
            }

            const alignClass =
              chapter.align === 'tl'
                ? 'items-start justify-start pt-[clamp(92px,11vh,120px)]'
                : chapter.align === 'br'
                  ? 'items-end justify-end pb-[clamp(112px,15vh,148px)]'
                  : 'items-end justify-start pb-[clamp(112px,15vh,148px)]'

            return (
              <section key={chapter.id} ref={(el) => { sectionRefs.current[idx] = el }} className={cn('min-h-[92dvh] flex atlas-container', alignClass)}>
                <article
                  className="pointer-events-auto max-w-[400px] bg-[#0B1216]/90 border border-white/14 border-t border-t-oxide/80 p-6 sm:p-7"
                  style={{ opacity: vis, transform: `translateY(${dy}px)` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-serif text-[36px] leading-[1.0] text-stage-ink">{chapter.title}</h2>
                    {ttsSupported && (
                      <button
                        type="button"
                        onClick={() => toggleNarrate(chapter.id, `${chapter.title}. ${chapter.body}`)}
                        aria-label={speakingChapter === chapter.id ? 'Stop narration' : `Listen to ${chapter.title}`}
                        className="mt-1 inline-flex h-8 w-8 items-center justify-center border border-white/18 text-stage-muted hover:text-oxide-soft hover:border-oxide-soft cursor-pointer shrink-0"
                      >
                        {speakingChapter === chapter.id ? <StopIcon className="w-3.5 h-3.5" /> : <PlayIcon className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>
                  <p className="text-[14px] leading-[1.62] text-stage-muted mt-3">{chapter.body}</p>

                  {regionTopics.length > 0 && (
                    <ul className="mt-4 pt-3 border-t border-white/12 grid grid-cols-1 gap-0.5 max-h-[200px] overflow-y-auto">
                      {regionTopics.slice(0, 6).map((topic) => (
                        <li key={topic.slug} className="flex items-center justify-between gap-2 border-b border-white/8 last:border-b-0">
                          <button type="button" onClick={() => setActiveSlug(topic.slug)} className="text-left min-h-[34px] text-[13.5px] text-stage-ink hover:text-oxide-soft cursor-pointer truncate">
                            {topic.title}
                          </button>
                          <Link to={`/topic/${topic.slug}`} className="font-display text-[11.5px] text-stage-muted hover:text-stage-ink shrink-0">Read</Link>
                        </li>
                      ))}
                    </ul>
                  )}

                  {chapter.domains && (
                    <div className="mt-4 flex flex-wrap gap-4 font-display text-[12.5px]">
                      <button type="button" onClick={() => openUniverse('3d', undefined, chapter.domains![0])} className="text-oxide-soft underline underline-offset-4 hover:text-stage-ink cursor-pointer">
                        Focus in 3D
                      </button>
                      <button type="button" onClick={() => openUniverse('2d', undefined, chapter.domains![0])} className="text-stage-muted hover:text-stage-ink cursor-pointer">
                        2D map
                      </button>
                    </div>
                  )}
                </article>
              </section>
            )
          })}
        </div>
      )}

      {/* Selected Topic Slide-over */}
      {activeTopic && (
        <aside aria-label={`Topic: ${activeTopic.title}`} className="fixed z-40 right-0 bottom-0 md:top-[56px] w-full md:w-[376px] max-h-[60dvh] md:max-h-[calc(100dvh-56px)] overflow-y-auto bg-[#0B1216]/96 border-t md:border-t-0 md:border-l border-white/14 p-6 sm:p-7 flex flex-col gap-5 text-stage-ink">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-display text-[12px] font-medium" style={{ color: DOMAIN_MAP[activeTopic.domain].accentLight }}>
                {DOMAIN_MAP[activeTopic.domain].label}, {DOMAIN_MAP[activeTopic.domain].regionName}
              </p>
              <h2 className="font-serif text-[34px] leading-[1.02] text-stage-ink mt-1">{activeTopic.title}</h2>
            </div>
            <button type="button" onClick={() => setActiveSlug(null)} aria-label="Close topic details" className="min-h-[36px] min-w-[36px] -mr-2 -mt-1 inline-flex items-center justify-center text-stage-muted hover:text-stage-ink cursor-pointer">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
          <p className="text-[14px] leading-[1.65] text-stage-muted">{activeTopic.summary}</p>
          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/topic/${activeTopic.slug}`} className="px-4 py-2 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover">
              Read topic
            </Link>
            <button
              type="button"
              onClick={() => openAi(`Explain ${activeTopic.title} simply`)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/22 text-stage-ink font-display text-[12.5px] hover:border-oxide-soft hover:text-oxide-soft cursor-pointer"
            >
              <ChatIcon className="w-3.5 h-3.5" />
              <span>Ask Atlas AI</span>
            </button>
            <button type="button" aria-pressed={activeSaved} onClick={() => toggleBookmark(activeTopic.slug)} className="font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer px-1">
              {activeSaved ? 'Saved' : 'Save'}
            </button>
          </div>
          <div className="border-t border-white/12 pt-4">
            <p className="font-display text-[12px] text-stage-muted mb-2">Connected pathways</p>
            <ul className="flex flex-col">
              {related.map((rel) => (
                <li key={rel.slug} className="border-b border-white/8 last:border-b-0">
                  <button type="button" onClick={() => setActiveSlug(rel.slug)} className="w-full text-left min-h-[38px] text-[13.5px] text-stage-ink hover:text-oxide-soft cursor-pointer">
                    {rel.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}
    </div>
  )
}
