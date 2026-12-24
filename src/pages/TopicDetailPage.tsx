import { Suspense, lazy, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { DOMAIN_MAP } from '../data/domains'
import { getConnectedTopics, getTopicBySlug } from '../data/topics'
import { KNOWLEDGE_PATHS } from '../data/paths'
import { useAtlasStore } from '../store/useAtlasStore'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useGsapReveal } from '../hooks/useGsapReveal'
import { LocalNeighborhoodD3 } from '../components/graph2d/LocalNeighborhoodD3'
import { SpecimenPlate } from '../components/visuals/SpecimenPlate'
import { CollectionAssignModal } from '../components/shared/CollectionAssignModal'
import { ActionLink } from '../components/primitives/Action'
import { EmptyPanel } from '../components/primitives/StatusFeedback'
import { ArrowRightIcon, BookmarkIcon, ChatIcon, PlusIcon } from '../components/primitives/Icons'

const TopicNodePreview = lazy(() =>
  import('../components/brain3d/TopicNodePreview').then((m) => ({ default: m.TopicNodePreview })),
)

export function TopicDetailPage() {
  const { slug = '' } = useParams()
  const topic = getTopicBySlug(slug)
  const containerRef = useRef<HTMLDivElement>(null)
  const [assignOpen, setAssignOpen] = useState(false)
  const [readProgress, setReadProgress] = useState(0)

  const recordVisit = useAtlasStore((s) => s.recordVisit)
  const toggleBookmark = useAtlasStore((s) => s.toggleBookmark)
  const openAi = useAtlasStore((s) => s.openAi)
  const saved = useAtlasStore((s) => (topic ? s.bookmarkedSlugs.includes(topic.slug) : false))

  useDocumentTitle(topic ? topic.title : 'Topic Not Found')
  useGsapReveal(containerRef, [slug])

  useEffect(() => { if (topic) recordVisit(topic.slug) }, [topic, recordVisit])

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      setReadProgress(total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [slug])

  if (!topic) {
    return (
      <div className="atlas-container pt-32 pb-20">
        <EmptyPanel title="Topic not found" description="No topic matches this address." action={<ActionLink to="/explore" tone="oxide">Return to Explore</ActionLink>} />
      </div>
    )
  }

  const domain = DOMAIN_MAP[topic.domain]
  const related = getConnectedTopics(topic)
  const containingPath = KNOWLEDGE_PATHS.find((p) => p.steps.some((s) => s.slug === topic.slug))
  const stepIdx = containingPath ? containingPath.steps.findIndex((s) => s.slug === topic.slug) : -1
  const nextStep = containingPath && stepIdx >= 0 && stepIdx + 1 < containingPath.steps.length ? getTopicBySlug(containingPath.steps[stepIdx + 1].slug) : undefined

  return (
    <div ref={containerRef} className="bg-stage text-stage-ink">
      <div aria-hidden="true" className="fixed top-[56px] left-0 right-0 h-[2px] z-40 pointer-events-none">
        <div className="h-full bg-oxide origin-left" style={{ transform: `scaleX(${readProgress})` }} />
      </div>

      {/* Split hero with live rotating 3D neural formation */}
      <section className="bg-[#090F13] pt-[56px] border-b border-white/10">
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[520px]">
          <div className="lg:col-span-7 atlas-container py-14 lg:py-20 flex flex-col justify-between gap-10">
            <div>
              <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-2 font-display text-[12.5px] text-stage-muted">
                <Link to="/" className="hover:text-stage-ink">Discover</Link>
                <span aria-hidden="true">›</span>
                <Link to={`/explore?domain=${domain.id}`} className="hover:text-stage-ink">{domain.label}</Link>
                <span aria-hidden="true">›</span>
                <span className="text-stage-ink">{topic.title}</span>
              </nav>

              <p className="font-display text-[13px] font-medium" style={{ color: domain.accentLight }}>
                {domain.label}, {domain.regionName}
              </p>
              <h1 className="font-serif font-normal text-stage-ink leading-[0.9] tracking-[-0.03em] text-[clamp(3rem,7vw,6rem)] mt-3 max-w-[14ch]">
                {topic.title}
              </h1>
              <p className="font-serif italic text-[clamp(1.35rem,2.2vw,1.9rem)] leading-[1.28] text-stage-muted max-w-[40ch] mt-5">
                {topic.subtitle}
              </p>
            </div>

            <div className="pt-6 border-t border-white/12 flex flex-col gap-6">
              <dl className="flex flex-wrap gap-x-10 gap-y-3 text-[13.5px]">
                <div>
                  <dt className="font-display text-[12px] text-stage-muted">Region</dt>
                  <dd className="mt-0.5 text-stage-ink">{topic.regionLabel}</dd>
                </div>
                <div>
                  <dt className="font-display text-[12px] text-stage-muted">Era</dt>
                  <dd className="mt-0.5 text-stage-ink">{topic.era}</dd>
                </div>
              </dl>

              <div className="flex flex-wrap items-center gap-4">
                <Link to={`/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`} className="px-5 py-2.5 bg-oxide hover:bg-oxide-hover text-[#070B0E] font-display text-[13px] font-medium">
                  Focus in 3D Brain
                </Link>
                <Link to={`/universe?mode=2d&topic=${topic.slug}&domain=${topic.domain}`} className="px-4 py-2.5 border border-white/22 hover:border-oxide-soft text-stage-ink font-display text-[13px]">
                  2D map
                </Link>
                <button
                  type="button"
                  onClick={() => openAi(`Explain ${topic.title} step by step`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white/8 hover:bg-white/14 border border-white/18 text-stage-ink font-display text-[13px] cursor-pointer"
                >
                  <ChatIcon className="w-3.5 h-3.5 text-oxide-soft" />
                  <span>Ask Atlas AI</span>
                </button>
                <button type="button" aria-pressed={saved} onClick={() => toggleBookmark(topic.slug)} className="inline-flex items-center gap-1.5 font-display text-[13px] text-stage-muted hover:text-stage-ink cursor-pointer px-1">
                  <BookmarkIcon filled={saved} className="w-3.5 h-3.5 text-oxide-soft" />
                  <span>{saved ? 'Saved' : 'Save'}</span>
                </button>
                <button type="button" onClick={() => setAssignOpen(true)} className="inline-flex items-center gap-1.5 font-display text-[13px] text-stage-muted hover:text-stage-ink cursor-pointer px-1">
                  <PlusIcon className="w-3.5 h-3.5" />
                  <span>Collect</span>
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 min-h-[340px] lg:min-h-[520px] border-t lg:border-t-0 lg:border-l border-white/12">
            <Suspense fallback={<div className="w-full h-full bg-[#090F13] flex items-center justify-center text-stage-muted text-[13px]">Loading node formation</div>}>
              <TopicNodePreview topic={topic} className="w-full h-full border-0 min-h-[340px]" />
            </Suspense>
          </div>
        </div>
      </section>

      {/* Dark scientific reading spread */}
      <article className="atlas-container py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-8">
            <SpecimenPlate motif={topic.motif} showDefaultCaption />
            <LocalNeighborhoodD3 topic={topic} />
            <nav aria-label="On this page" className="hidden lg:flex flex-col gap-1.5 pt-3 border-t border-white/12">
              <p className="font-display text-[12px] font-medium text-stage-muted pb-1">On this page</p>
              {topic.sections.map((section) => (
                <a key={section.id} href={`#${section.id}`} className="py-1 text-[13.5px] text-slate hover:text-oxide-soft transition-colors">
                  {section.heading}
                </a>
              ))}
              <a href="#literature" className="py-1 text-[13.5px] text-slate hover:text-oxide-soft transition-colors">
                References
              </a>
            </nav>
          </aside>

          <div className="lg:col-span-8 flex flex-col gap-14 max-w-[66ch]">
            <p className="drop-cap text-[19px] sm:text-[21px] leading-[1.68] text-stage-ink">
              {topic.summary}
            </p>

            {topic.sections.map((section) => (
              <section key={section.id} id={section.id} className="scroll-mt-24 flex flex-col gap-5">
                <h2 className="font-serif text-[36px] sm:text-[42px] leading-[1.05] tracking-[-0.015em] text-stage-ink">{section.heading}</h2>
                {section.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-[16px] leading-[1.78] text-slate">{p}</p>
                ))}
                {section.equation && (
                  <figure className="my-3 bg-[#0D1419] text-stage-ink px-8 py-9 border border-white/10 border-l-2 border-l-oxide">
                    <p className="font-serif text-[28px] sm:text-[32px]">{section.equation.expression}</p>
                    <figcaption className="font-mono text-[11px] text-stage-muted mt-3">{section.equation.caption}</figcaption>
                  </figure>
                )}
                {section.marginalia && (
                  <blockquote className="my-2 border-l-2 border-oxide pl-6 py-1 font-serif italic text-[22px] leading-[1.42] text-stage-ink">
                    {section.marginalia}
                  </blockquote>
                )}
              </section>
            ))}

            <section id="literature" className="scroll-mt-24 border-t border-white/12 pt-10">
              <h2 className="font-display text-[13px] font-medium text-stage-muted mb-5">References</h2>
              <ol className="flex flex-col gap-4 text-[14.5px] leading-[1.65] text-slate list-decimal list-inside">
                {topic.references.map((ref, idx) => (
                  <li key={idx}>
                    <span className="text-stage-ink font-medium">{ref.authors}</span> ({ref.year}). <em className="italic">{ref.title}</em>. {ref.publication}.
                  </li>
                ))}
              </ol>
            </section>

            <section aria-labelledby="connected-heading" className="border-t border-white/12 pt-10">
              <h2 id="connected-heading" className="font-display text-[13px] font-medium text-stage-muted mb-4">Connected pathways</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {related.map((rel) => (
                  <Link key={rel.slug} to={`/topic/${rel.slug}`} className="p-5 bg-[#0D1419] border border-white/12 hover:border-oxide-soft transition-colors group">
                    <p className="font-display text-[12px] font-medium" style={{ color: DOMAIN_MAP[rel.domain].accentLight }}>{DOMAIN_MAP[rel.domain].label}</p>
                    <p className="font-serif text-[26px] leading-tight text-stage-ink group-hover:text-oxide-soft mt-1">{rel.title}</p>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      </article>

      {containingPath && (
        <section className="bg-[#0A1015] text-stage-ink mt-8 border-t border-white/10">
          <div className="atlas-container py-16 flex flex-col sm:flex-row sm:items-end justify-between gap-8">
            <div>
              <p className="font-display text-[13px] text-oxide-soft">{nextStep ? `Next in ${containingPath.title}` : containingPath.title}</p>
              <p className="font-serif text-[clamp(2.2rem,4.4vw,3.6rem)] leading-[1.0] mt-2">
                {nextStep ? nextStep.title : 'Back to reading path'}
              </p>
            </div>
            <Link to={nextStep ? `/topic/${nextStep.slug}` : `/paths?path=${containingPath.id}`} className="inline-flex items-center gap-2 px-5 py-3 bg-oxide hover:bg-oxide-hover text-[#070B0E] font-display text-[13px] font-medium">
              <span>{nextStep ? `Read ${nextStep.title}` : 'View path'}</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      <CollectionAssignModal open={assignOpen} onClose={() => setAssignOpen(false)} topicSlug={topic.slug} topicTitle={topic.title} />
    </div>
  )
}
