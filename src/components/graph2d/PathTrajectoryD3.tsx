import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { DOMAIN_MAP } from '../../data/domains'
import { getTopicBySlug } from '../../data/topics'
import type { KnowledgePath } from '../../data/types'

/**
 * Synaptic anterior-posterior pathway chart showing how each learning sequence
 * traverses brain regions along the cortical vertical axis (Y height).
 */
export function PathTrajectoryD3({
  path,
  completedSlugs,
  activeStepSlug,
  onSelectStep,
}: {
  path: KnowledgePath
  completedSlugs: string[]
  activeStepSlug: string
  onSelectStep: (slug: string) => void
}) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const width = 960
    const margin = { left: 168, right: 86 }
    const items = path.steps
      .map((step, idx) => ({ step, idx, topic: getTopicBySlug(step.slug) }))
      .filter((x): x is { step: typeof path.steps[number]; idx: number; topic: NonNullable<ReturnType<typeof getTopicBySlug>> } => Boolean(x.topic))

    const x = d3.scalePoint<string>().domain(items.map((n) => n.step.slug)).range([margin.left, width - margin.right])
    const y = d3.scaleLinear().domain([-1.8, 3.0]).range([132, 42])

    const svg = d3.select(svgEl)
    svg.selectAll('*').remove()

    ;[
      { level: -1.1, label: 'Deep memory' },
      { level: 0.7, label: 'Callosal core' },
      { level: 2.5, label: 'Dorsal cortex' },
    ].forEach((lvl) => {
      svg.append('line').attr('x1', 112).attr('y1', y(lvl.level)).attr('x2', width - 28).attr('y2', y(lvl.level)).attr('stroke', 'rgba(237,234,225,0.12)').attr('stroke-dasharray', '3 6').attr('stroke-width', 1)
      svg.append('text').attr('x', 18).attr('y', y(lvl.level) + 3.5).attr('fill', '#8F9AA1').attr('font-family', 'Inter Tight, sans-serif').attr('font-size', '10.5px').text(lvl.label)
    })

    const lineGen = d3
      .line<(typeof items)[number]>()
      .x((d) => x(d.step.slug) ?? 0)
      .y((d) => y(d.topic.brainPos[1]))
      .curve(d3.curveMonotoneX)

    svg.append('path').datum(items).attr('d', lineGen).attr('fill', 'none').attr('stroke', path.accent).attr('stroke-width', 2)

    const g = svg
      .append('g')
      .selectAll('g')
      .data(items)
      .join('g')
      .attr('transform', (d) => `translate(${x(d.step.slug) ?? 0},${y(d.topic.brainPos[1])})`)
      .attr('role', 'button')
      .attr('tabindex', 0)
      .style('cursor', 'pointer')
      .on('click', (_e, d) => onSelectStep(d.step.slug))
      .on('keydown', (e: KeyboardEvent, d) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onSelectStep(d.step.slug)
        }
      })

    g.append('circle')
      .attr('r', 8.5)
      .attr('fill', (d) => (completedSlugs.includes(d.step.slug) ? DOMAIN_MAP[d.topic.domain].accent : '#0D1419'))
      .attr('stroke', (d) => (d.step.slug === activeStepSlug ? '#F7D59C' : DOMAIN_MAP[d.topic.domain].accentLight))
      .attr('stroke-width', (d) => (d.step.slug === activeStepSlug ? 2.6 : 1.5))

    g.append('text')
      .attr('y', -18)
      .attr('text-anchor', 'middle')
      .attr('fill', '#9BA5AB')
      .attr('font-family', 'Inter Tight, sans-serif')
      .attr('font-size', '11px')
      .attr('font-weight', 500)
      .text((d) => `Step ${d.idx + 1}`)

    g.append('text')
      .attr('y', 28)
      .attr('text-anchor', 'middle')
      .attr('fill', '#EDEAE1')
      .attr('font-weight', (d) => (d.step.slug === activeStepSlug ? 600 : 400))
      .attr('font-family', 'Inter Tight, sans-serif')
      .attr('font-size', '13px')
      .text((d) => d.topic.title)
  }, [path, completedSlugs, activeStepSlug, onSelectStep])

  return (
    <div className="bg-paper border border-white/12 py-6 px-4 overflow-x-auto">
      <div className="min-w-[640px]">
        <svg ref={svgRef} viewBox="0 0 960 176" role="img" aria-label={`Neural pathway trajectory for ${path.title}`} className="w-full h-auto block" />
      </div>
    </div>
  )
}
