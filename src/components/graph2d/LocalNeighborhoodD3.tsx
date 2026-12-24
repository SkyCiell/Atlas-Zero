import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import * as d3 from 'd3'
import { DOMAIN_MAP } from '../../data/domains'
import { getConnectedTopics } from '../../data/topics'
import type { KnowledgeTopic } from '../../data/types'

export function LocalNeighborhoodD3({ topic }: { topic: KnowledgeTopic }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const width = 440
    const height = 270
    const cx = width / 2
    const cy = height / 2
    const r = 82

    const svg = d3.select(svgEl)
    svg.selectAll('*').remove()

    const neighbors = getConnectedTopics(topic)
    svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', r).attr('fill', 'none').attr('stroke', 'rgba(237,234,225,0.16)').attr('stroke-dasharray', '2 5')

    const pts = neighbors.map((n, i) => {
      const a = (i / Math.max(1, neighbors.length)) * Math.PI * 2 - Math.PI / 2
      return { node: n, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
    })

    svg.append('g').selectAll('line').data(pts).join('line').attr('x1', cx).attr('y1', cy).attr('x2', (d) => d.x).attr('y2', (d) => d.y).attr('stroke', DOMAIN_MAP[topic.domain].accentLight).attr('stroke-opacity', 0.55).attr('stroke-width', 1.2)

    const g = svg.append('g').selectAll('g').data(pts).join('g').attr('role', 'button').attr('tabindex', 0).style('cursor', 'pointer')
      .on('click', (_e, d) => navigate(`/topic/${d.node.slug}`))
      .on('keydown', (e: KeyboardEvent, d) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); navigate(`/topic/${d.node.slug}`) } })

    g.append('circle').attr('cx', (d) => d.x).attr('cy', (d) => d.y).attr('r', 5.5).attr('fill', '#0D1419').attr('stroke', (d) => DOMAIN_MAP[d.node.domain].accentLight).attr('stroke-width', 1.5)
    g.append('text').attr('x', (d) => d.x + (d.x < cx - 8 ? -12 : d.x > cx + 8 ? 12 : 0)).attr('y', (d) => d.y + (d.y < cy - 28 ? -12 : d.y > cy + 28 ? 20 : 4)).attr('text-anchor', (d) => (d.x < cx - 8 ? 'end' : d.x > cx + 8 ? 'start' : 'middle')).attr('fill', '#EDEAE1').attr('font-family', 'Inter Tight, sans-serif').attr('font-size', '11.5px').text((d) => d.node.title)

    svg.append('circle').attr('cx', cx).attr('cy', cy).attr('r', 8).attr('fill', DOMAIN_MAP[topic.domain].accent)
  }, [topic, navigate])

  return (
    <figure className="m-0 border-t border-b border-white/12 py-4 bg-[#0B1115] px-2">
      <svg ref={svgRef} viewBox="0 0 440 270" role="img" aria-label={`Connected neural neighbors near ${topic.title}`} className="w-full h-auto block" />
      <figcaption className="pt-2 px-2 font-display text-[12px] text-stage-muted">
        Direct synaptic links. Select any node to jump there.
      </figcaption>
    </figure>
  )
}
