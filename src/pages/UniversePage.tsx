import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DOMAINS, DOMAIN_MAP } from '../data/domains'
import { TOPICS, getConnectedTopics, getTopicBySlug } from '../data/topics'
import type { DomainId, ExplorationMode, NeuralViewPreset } from '../data/types'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { cn } from '../lib/cn'
import { KnowledgeGraph2D } from '../components/graph2d/KnowledgeGraph2D'
import { BrainRegionMap } from '../components/brain3d/BrainRegionMap'
import { SpecimenPlate } from '../components/visuals/SpecimenPlate'
import { CollectionAssignModal } from '../components/shared/CollectionAssignModal'
import { BookmarkIcon, ChatIcon, CloseIcon, PlusIcon } from '../components/primitives/Icons'
import { NeuralSelect } from '../components/primitives/NeuralDropdown'
import { audioEngine } from '../lib/audioEngine'

const BrainCanvas = lazy(() =>
  import('../components/brain3d/BrainCanvas').then((m) => ({ default: m.BrainCanvas })),
)

const VALID_DOMAINS = new Set<string>(DOMAINS.map((d) => d.id))

export function UniversePage() {
  const [params, setParams] = useSearchParams()
  const reducedMotion = useReducedMotion()
  const [inspectorCollapsed, setInspectorCollapsed] = useState(() => !params.get('topic'))
  const [assignOpen, setAssignOpen] = useState(false)
  const [showLabels, setShowLabels] = useState(true)
  const [liveStatus, setLiveStatus] = useState('')
  const inspectTriggerRef = useRef<HTMLButtonElement>(null)

  const storeMode = useAtlasStore((s) => s.explorationMode)
  const storeDomain = useAtlasStore((s) => s.activeDomain)
  const viewPreset = useAtlasStore((s) => s.viewPreset)
  const setStoreMode = useAtlasStore((s) => s.setExplorationMode)
  const setStoreSlug = useAtlasStore((s) => s.setSelectedSlug)
  const setStoreDomain = useAtlasStore((s) => s.setActiveDomain)
  const setViewPreset = useAtlasStore((s) => s.setViewPreset)
  const openAi = useAtlasStore((s) => s.openAi)
  const aiHighlightSlugs = useAtlasStore((s) => s.aiHighlightSlugs)
  const clearAiHighlights = useAtlasStore((s) => s.clearAiHighlights)
  const bookmarked = useAtlasStore((s) => s.bookmarkedSlugs)
  const toggleBookmark = useAtlasStore((s) => s.toggleBookmark)

  const rawMode = params.get('mode')
  const mode: ExplorationMode = rawMode === '2d' ? '2d' : rawMode === '3d' ? '3d' : storeMode

  const rawDomain = params.get('domain')
  const activeDomain: DomainId | 'all' =
    rawDomain && VALID_DOMAINS.has(rawDomain) ? (rawDomain as DomainId) : rawDomain === 'all' ? 'all' : storeDomain

  const rawTopic = params.get('topic')
  const selectedSlug =
    rawTopic && rawTopic !== 'none' && getTopicBySlug(rawTopic) ? rawTopic : null

  const selectedTopic = selectedSlug ? getTopicBySlug(selectedSlug) ?? null : null
  const isSaved = selectedTopic ? bookmarked.includes(selectedTopic.slug) : false
  const related = selectedTopic ? getConnectedTopics(selectedTopic) : []

  useDocumentTitle(mode === '3d' ? '3D Brain' : '2D Neural Map')

  useEffect(() => {
    setStoreMode(mode)
    setStoreDomain(activeDomain)
    setStoreSlug(selectedSlug)
    if (rawDomain && VALID_DOMAINS.has(rawDomain) && !rawTopic) {
      setViewPreset(rawDomain as DomainId)
    }
  }, [mode, activeDomain, selectedSlug, rawDomain, rawTopic, setStoreMode, setStoreDomain, setStoreSlug, setViewPreset])

  const updateParams = useCallback(
    (patch: { mode?: ExplorationMode; domain?: DomainId | 'all'; topic?: string | null }) => {
      const next = new URLSearchParams(params)
      if (patch.mode) next.set('mode', patch.mode)
      if (patch.topic !== undefined) next.set('topic', patch.topic ?? 'none')
      if (patch.domain !== undefined) {
        if (patch.domain === 'all') next.delete('domain')
        else next.set('domain', patch.domain)
      }
      setParams(next, { replace: true })
    },
    [params, setParams],
  )

  const handleSelectTopic = useCallback(
    (slug: string) => {
      setInspectorCollapsed(false)
      setStoreSlug(slug)
      setViewPreset('focus')
      audioEngine.playSelectCue()
      const t = getTopicBySlug(slug)
      if (t) setLiveStatus(`Focused ${t.title} in ${DOMAIN_MAP[t.domain].regionName}.`)
      updateParams({ topic: slug })
    },
    [setStoreSlug, setViewPreset, updateParams],
  )

  const handleCloseInspector = useCallback(() => {
    setInspectorCollapsed(true)
    window.setTimeout(() => inspectTriggerRef.current?.focus(), 0)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !assignOpen && !inspectorCollapsed) {
        e.preventDefault()
        handleCloseInspector()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [assignOpen, inspectorCollapsed, handleCloseInspector])

  const handleDomainJump = (domain: DomainId | 'all') => {
    setStoreDomain(domain)
    setViewPreset(domain === 'all' ? 'overview' : domain)
    audioEngine.playNavigateCue()
    audioEngine.setRegionTone(domain)
    setLiveStatus(domain === 'all' ? 'Returned to full brain view.' : `Focused ${DOMAIN_MAP[domain].label} (${DOMAIN_MAP[domain].regionName}).`)
    updateParams({ domain, topic: domain === 'all' ? selectedSlug : null })
  }

  const handleModeSwitch = (nextMode: ExplorationMode) => {
    setStoreMode(nextMode)
    updateParams({ mode: nextMode, domain: activeDomain, topic: selectedSlug })
  }

  const applyPreset = (preset: NeuralViewPreset) => {
    setViewPreset(preset)
  }

  const stepNode = (dir: 1 | -1) => {
    const pool = activeDomain === 'all' ? TOPICS : TOPICS.filter((t) => t.domain === activeDomain)
    if (!pool.length) return
    const idx = pool.findIndex((t) => t.slug === selectedSlug)
    const next = idx < 0 ? 0 : (idx + dir + pool.length) % pool.length
    handleSelectTopic(pool[next].slug)
  }

  return (
    <div className="relative w-full h-full bg-stage text-stage-ink overflow-hidden select-none">
      <span className="sr-only" role="status" aria-live="polite">{liveStatus}</span>

      {/* Unobstructed full-bleed 3D Brain Universe or synchronized D3 2D Neural Map */}
      <div
        className={cn(
          'absolute top-0 bottom-0 left-0 z-0',
          selectedTopic && !inspectorCollapsed ? 'right-0 md:right-[376px]' : 'right-0',
        )}
      >
        {mode === '3d' ? (
          <Suspense
            fallback={
              <div className="w-full h-full flex items-center justify-center bg-stage font-display text-[13px] text-stage-muted">
                Generating neural universe
              </div>
            }
          >
            <BrainCanvas
              selectedSlug={selectedSlug}
              activeDomain={activeDomain}
              viewPreset={viewPreset}
              aiHighlightSlugs={aiHighlightSlugs}
              showLabels={showLabels}
              interactive
              reducedMotion={reducedMotion}
              onSelectTopic={handleSelectTopic}
              onSwitchTo2D={() => handleModeSwitch('2d')}
            />
          </Suspense>
        ) : (
          <KnowledgeGraph2D
            key={selectedTopic && !inspectorCollapsed ? 'split' : 'full'}
            selectedSlug={selectedSlug}
            activeDomain={activeDomain}
            onSelectTopic={handleSelectTopic}
          />
        )}
      </div>

      {/* Top-left context-aware brain region & topic jump dropdown */}
      <div
        className={cn(
          'pointer-events-none absolute top-4 left-5 z-30 flex items-start justify-between gap-4',
          selectedTopic && !inspectorCollapsed ? 'right-5 md:right-[396px]' : 'right-5',
        )}
      >
        <div className="pointer-events-auto flex flex-wrap items-center gap-3">
          <NeuralSelect
            ariaLabel="Jump to brain region"
            value={activeDomain}
            onChange={(val) => handleDomainJump(val as DomainId | 'all')}
            containerClassName="min-w-[218px]"
            className="min-h-[38px] bg-[#0B1216]/90 border border-white/14 hover:border-oxide-soft/70 py-1.5"
            options={[
              {
                value: 'all',
                label: 'Full Brain Universe',
                description: 'All seven regions and twenty connected topics.',
                accent: '#EBA687',
              },
              ...DOMAINS.map((d) => ({
                value: d.id,
                label: d.label,
                description: d.anatomicalZone,
                meta: d.regionName,
                accent: d.accentLight,
                connections: TOPICS.filter((t) => t.domain === d.id).map((t) => t.title),
              })),
            ]}
          />

          <NeuralSelect
            ariaLabel="Jump to knowledge topic"
            value={selectedSlug ?? ''}
            placeholder="Jump to topic"
            onChange={(slug) => {
              if (slug) handleSelectTopic(slug)
            }}
            containerClassName="hidden sm:flex min-w-[200px]"
            className="min-h-[38px] bg-[#0B1216]/90 border border-white/14 hover:border-oxide-soft/70 py-1.5"
            options={(activeDomain === 'all' ? TOPICS : TOPICS.filter((t) => t.domain === activeDomain)).map((t) => ({
              value: t.slug,
              label: t.title,
              description: t.regionLabel,
              meta: DOMAIN_MAP[t.domain].label,
              accent: DOMAIN_MAP[t.domain].accentLight,
              connections: t.connections
                .map((s) => getTopicBySlug(s)?.title)
                .filter((x): x is string => Boolean(x)),
            }))}
          />

          {aiHighlightSlugs.length > 0 && (
            <button
              type="button"
              onClick={clearAiHighlights}
              className="px-3 min-h-[38px] bg-[#0B1216]/94 border border-oxide-soft text-oxide-soft font-display text-[12px] cursor-pointer hover:bg-oxide hover:text-[#070B0E] transition-colors"
            >
              Clear AI highlights
            </button>
          )}
          {selectedTopic && inspectorCollapsed && (
            <button
              ref={inspectTriggerRef}
              type="button"
              onClick={() => setInspectorCollapsed(false)}
              className="px-3 min-h-[38px] bg-[#0B1216]/92 border border-white/18 text-stage-ink font-display text-[12px] cursor-pointer hover:border-oxide-soft"
            >
              Details: {selectedTopic.title}
            </button>
          )}
        </div>
      </div>

      {/* Bottom-left compact lateral Brain Region Map SVG */}
      {mode === '3d' && (
        <div className="pointer-events-auto hidden md:block absolute bottom-20 left-5 z-20">
          <BrainRegionMap activeDomain={activeDomain} onSelectRegion={handleDomainJump} />
        </div>
      )}

      {/* Floating bottom spatial navigation dock (shifts left cleanly when inspector drawer is open) */}
      <div
        className={cn(
          'pointer-events-none absolute bottom-5 left-4 z-20 flex justify-center',
          selectedTopic && !inspectorCollapsed ? 'right-4 md:right-[392px]' : 'right-4',
        )}
      >
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 bg-[#0B1216]/94 border border-white/14 px-3.5 py-2 text-[12px]">
          <div role="group" aria-label="Switch 3D Brain and 2D Map" className="flex items-center gap-1 pr-3 border-r border-white/12">
            <button
              type="button"
              aria-pressed={mode === '3d'}
              onClick={() => handleModeSwitch('3d')}
              className={cn('px-2.5 py-1 font-display cursor-pointer transition-colors', mode === '3d' ? 'bg-oxide text-[#070B0E] font-medium' : 'text-stage-muted hover:text-stage-ink')}
            >
              3D
            </button>
            <button
              type="button"
              aria-pressed={mode === '2d'}
              onClick={() => handleModeSwitch('2d')}
              className={cn('px-2.5 py-1 font-display cursor-pointer transition-colors', mode === '2d' ? 'bg-oxide text-[#070B0E] font-medium' : 'text-stage-muted hover:text-stage-ink')}
            >
              2D Map
            </button>
          </div>

          <div role="group" aria-label="Filter brain region" className="flex items-center gap-2.5 pr-3 border-r border-white/12 overflow-x-auto max-w-[66vw]">
            <button type="button" aria-pressed={activeDomain === 'all'} onClick={() => handleDomainJump('all')} className={cn('font-display whitespace-nowrap cursor-pointer', activeDomain === 'all' ? 'text-oxide-soft font-medium' : 'text-stage-muted hover:text-stage-ink')}>
              All
            </button>
            {DOMAINS.map((domain) => (
              <button
                key={domain.id}
                type="button"
                aria-pressed={activeDomain === domain.id}
                onClick={() => handleDomainJump(domain.id)}
                className={cn('font-display whitespace-nowrap cursor-pointer flex items-center gap-1.5', activeDomain === domain.id ? 'text-stage-ink font-medium' : 'text-stage-muted hover:text-stage-ink')}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: domain.accentLight }} aria-hidden="true" />
                <span>{domain.label}</span>
              </button>
            ))}
          </div>

          {mode === '3d' && (
            <div role="group" aria-label="Camera presets" className="hidden lg:flex items-center gap-2.5 pr-3 border-r border-white/12">
              {([
                { id: 'overview', label: '3/4' },
                { id: 'lateral', label: 'Side' },
                { id: 'dorsal', label: 'Top' },
                { id: 'core', label: 'Core' },
              ] as const).map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={viewPreset === preset.id}
                  onClick={() => applyPreset(preset.id)}
                  className={cn('font-display whitespace-nowrap cursor-pointer', viewPreset === preset.id ? 'text-stage-ink font-medium underline underline-offset-4 decoration-oxide-soft' : 'text-stage-muted hover:text-stage-ink')}
                >
                  {preset.label}
                </button>
              ))}
              <button type="button" aria-pressed={showLabels} onClick={() => setShowLabels((v) => !v)} className="font-display text-stage-muted hover:text-stage-ink whitespace-nowrap cursor-pointer">
                {showLabels ? 'Hide labels' : 'Labels'}
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <button type="button" onClick={() => stepNode(-1)} className="font-display text-stage-muted hover:text-stage-ink cursor-pointer">Prev</button>
            <button type="button" onClick={() => stepNode(1)} className="font-display text-stage-muted hover:text-stage-ink cursor-pointer">Next</button>
          </div>
        </div>
      </div>

      {/* Right-edge contextual neural node inspector */}
      {selectedTopic && !inspectorCollapsed && (
        <aside aria-label={`Selected topic: ${selectedTopic.title}`} className="fixed md:absolute z-30 right-0 bottom-0 md:top-0 w-full md:w-[376px] max-h-[52dvh] md:max-h-full overflow-y-auto bg-[#0B1216]/96 border-t md:border-t-0 md:border-l border-white/14 p-6 sm:p-7 flex flex-col gap-5 select-text text-stage-ink">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-[12px] font-medium" style={{ color: DOMAIN_MAP[selectedTopic.domain].accentLight }}>
                {DOMAIN_MAP[selectedTopic.domain].label}
              </p>
              <h1 className="font-serif text-[36px] leading-[1.0] text-stage-ink mt-1">{selectedTopic.title}</h1>
              <p className="font-display text-[12px] text-stage-muted mt-1.5">{selectedTopic.regionLabel}</p>
            </div>
            <button type="button" onClick={handleCloseInspector} aria-label="Close topic details" className="min-h-[36px] min-w-[36px] -mr-2 -mt-1 inline-flex items-center justify-center text-stage-muted hover:text-stage-ink cursor-pointer">
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden md:block">
            <SpecimenPlate motif={selectedTopic.motif} showDefaultCaption />
          </div>

          <p className="text-[14px] leading-[1.65] text-stage-muted">{selectedTopic.summary}</p>

          <div className="flex flex-wrap items-center gap-3">
            <Link to={`/topic/${selectedTopic.slug}`} className="px-4 py-2 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover">
              Read topic
            </Link>
            <button
              type="button"
              onClick={() => openAi(`Explain ${selectedTopic.title} step by step`)}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/22 text-stage-ink font-display text-[12.5px] hover:border-oxide-soft hover:text-oxide-soft cursor-pointer"
            >
              <ChatIcon className="w-3.5 h-3.5" />
              <span>Ask Atlas AI</span>
            </button>
            <button type="button" aria-pressed={isSaved} onClick={() => toggleBookmark(selectedTopic.slug)} className="inline-flex items-center gap-1 font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer px-1">
              <BookmarkIcon filled={isSaved} className="w-3.5 h-3.5 text-oxide-soft" />
              <span>{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button type="button" onClick={() => setAssignOpen(true)} className="inline-flex items-center gap-1 font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer px-1">
              <PlusIcon className="w-3.5 h-3.5" />
              <span>Collect</span>
            </button>
          </div>

          <div className="border-t border-white/12 pt-4">
            <h2 className="font-display text-[12px] text-stage-muted mb-2">Connected synaptic pathways</h2>
            <ul className="flex flex-col">
              {related.map((rel) => (
                <li key={rel.slug} className="flex items-center justify-between gap-2 border-b border-white/8 last:border-b-0">
                  <button type="button" onClick={() => handleSelectTopic(rel.slug)} className="min-h-[38px] text-left flex-1 text-[13.5px] text-stage-ink hover:text-oxide-soft cursor-pointer truncate">
                    {rel.title}
                  </button>
                  <Link to={`/topic/${rel.slug}`} className="font-display text-[12px] text-oxide-soft hover:text-stage-ink px-1 shrink-0">Open</Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      )}

      {selectedTopic && (
        <CollectionAssignModal open={assignOpen} onClose={() => setAssignOpen(false)} topicSlug={selectedTopic.slug} topicTitle={selectedTopic.title} />
      )}
    </div>
  )
}
