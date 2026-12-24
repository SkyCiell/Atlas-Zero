import { useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { KNOWLEDGE_PATHS } from '../data/paths'
import { DOMAIN_MAP } from '../data/domains'
import { getTopicBySlug } from '../data/topics'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { cn } from '../lib/cn'
import { SpecimenPlate } from '../components/visuals/SpecimenPlate'
import { PathTrajectoryD3 } from '../components/graph2d/PathTrajectoryD3'
import { CheckIcon } from '../components/primitives/Icons'

export function KnowledgePathsPage() {
  const ref = useRef<HTMLDivElement>(null)
  const [params, setParams] = useSearchParams()
  const completedMap = useAtlasStore((s) => s.completedPathSteps)
  const togglePathStep = useAtlasStore((s) => s.togglePathStep)

  useDocumentTitle('Knowledge Paths')
  useGsapReveal(ref, [])

  const activePath = KNOWLEDGE_PATHS.find((p) => p.id === params.get('path')) ?? KNOWLEDGE_PATHS[0]
  const [activeStepSlug, setActiveStepSlug] = useState(activePath.steps[0].slug)
  const completed = completedMap[activePath.id] ?? []
  const safeStep = activePath.steps.some((s) => s.slug === activeStepSlug) ? activeStepSlug : activePath.steps[0].slug

  const totalSteps = KNOWLEDGE_PATHS.reduce((sum, p) => sum + p.steps.length, 0)
  const totalCompleted = KNOWLEDGE_PATHS.reduce((sum, p) => sum + (completedMap[p.id] ?? []).length, 0)

  const switchPath = (id: string) => {
    const target = KNOWLEDGE_PATHS.find((p) => p.id === id)
    if (!target) return
    setActiveStepSlug(target.steps[0].slug)
    setParams({ path: id }, { replace: true })
  }

  return (
    <div ref={ref} className="bg-stage text-stage-ink">
      <section className="bg-[#090F13] pt-24 pb-12 sm:pt-28 border-b border-white/10">
        <div className="atlas-container flex flex-col gap-8">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-4 pb-6 border-b border-white/12">
            <h1 className="font-serif font-normal text-[clamp(2.8rem,5.5vw,4.6rem)] leading-[0.95]">
              Knowledge paths
            </h1>
            <p className="font-display text-[13.5px] text-stage-muted tabular-nums">
              {totalCompleted} of {totalSteps} completed
            </p>
          </div>

          <nav aria-label="Available paths" className="flex items-stretch gap-4 overflow-x-auto pb-1">
            {KNOWLEDGE_PATHS.map((path) => {
              const active = path.id === activePath.id
              const doneCount = (completedMap[path.id] ?? []).length
              return (
                <button
                  key={path.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => switchPath(path.id)}
                  className={cn(
                    'shrink-0 text-left px-5 py-4 border cursor-pointer transition-colors min-w-[230px]',
                    active
                      ? 'bg-oxide border-oxide text-[#070B0E]'
                      : 'bg-white/4 border-white/12 text-stage-muted hover:text-stage-ink hover:border-white/30',
                  )}
                >
                  <span className={cn('block font-serif text-[24px] leading-tight', active ? 'text-[#070B0E]' : 'text-stage-ink')}>{path.title}</span>
                  <span className={cn('block font-display text-[12px] mt-1 tabular-nums', active ? 'text-[#070B0E]/85' : 'text-stage-muted')}>
                    {doneCount} of {path.steps.length} done
                  </span>
                </button>
              )
            })}
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pt-2">
            <div className="lg:col-span-8">
              <h2 className="font-serif text-[clamp(2.2rem,3.8vw,3.4rem)] leading-[1.02]">{activePath.title}</h2>
              <p className="text-[16.5px] leading-[1.6] text-stage-muted max-w-[54ch] mt-2">{activePath.question}</p>
            </div>
            <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
              <Link to={`/universe?mode=3d&topic=${safeStep}`} className="px-5 py-2.5 bg-oxide hover:bg-oxide-hover text-[#070B0E] font-display text-[13px] font-medium">
                Trace in 3D
              </Link>
              <Link to={`/universe?mode=2d&topic=${safeStep}`} className="px-4 py-2.5 border border-white/22 hover:border-oxide-soft text-stage-ink font-display text-[13px]">
                2D map
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="atlas-container py-12 flex flex-col gap-12">
        <PathTrajectoryD3
          path={activePath}
          completedSlugs={completed}
          activeStepSlug={safeStep}
          onSelectStep={setActiveStepSlug}
        />

        <ol className="flex flex-col gap-8">
          {activePath.steps.map((step, idx) => {
            const topic = getTopicBySlug(step.slug)
            if (!topic) return null
            const isDone = completed.includes(step.slug)
            const domain = DOMAIN_MAP[topic.domain]
            const isSelected = safeStep === step.slug
            const flip = idx % 2 === 1
            return (
              <li
                key={step.slug}
                className={cn(
                  'grid grid-cols-1 md:grid-cols-12 gap-8 items-center p-6 sm:p-8 border transition-colors',
                  isSelected ? 'bg-[#111B22] border-oxide-soft' : 'bg-[#0D1419] border-white/12',
                )}
              >
                <div className={cn('md:col-span-5', flip && 'md:order-2')}>
                  <Link to={`/topic/${topic.slug}`} className="block">
                    <SpecimenPlate motif={topic.motif} />
                  </Link>
                </div>

                <div className={cn('md:col-span-7 flex flex-col gap-3', flip && 'md:order-1')}>
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-[12.5px] font-medium" style={{ color: domain.accentLight }}>
                      Step {idx + 1}: {domain.label}, {domain.regionName}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePathStep(activePath.id, step.slug)}
                      aria-pressed={isDone}
                      className={cn(
                        'inline-flex items-center gap-2 px-3 py-1 border font-display text-[12px] cursor-pointer transition-colors',
                        isDone ? 'bg-oxide text-[#070B0E] border-oxide font-medium' : 'border-white/22 text-stage-muted hover:border-white/45 hover:text-stage-ink',
                      )}
                    >
                      <CheckIcon className="w-3 h-3" />
                      <span>{isDone ? 'Completed' : 'Mark done'}</span>
                    </button>
                  </div>

                  <h3 className="font-serif text-[36px] leading-[1.02] text-stage-ink">
                    <Link to={`/topic/${topic.slug}`} className="hover:text-oxide-soft">{topic.title}</Link>
                  </h3>
                  <p className="text-[15.5px] leading-[1.62] text-stage-ink max-w-[56ch]">{step.prompt}</p>
                  <p className="font-serif italic text-[19px] leading-[1.4] text-stage-muted max-w-[52ch]">{step.bridge}</p>
                  <div className="flex flex-wrap items-center gap-5 pt-2 font-display text-[13px]">
                    <Link to={`/topic/${topic.slug}`} className="text-oxide-soft underline underline-offset-4 hover:text-stage-ink">Read topic</Link>
                    <Link to={`/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`} className="text-stage-muted hover:text-stage-ink">Focus in 3D</Link>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
