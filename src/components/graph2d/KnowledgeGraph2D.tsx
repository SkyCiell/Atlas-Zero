import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { DOMAINS, DOMAIN_MAP } from '../../data/domains'
import { TOPICS, getAllTopicEdges } from '../../data/topics'
import type { DomainId, KnowledgeTopic } from '../../data/types'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useAtlasStore } from '../../store/useAtlasStore'
import { ResetIcon } from '../primitives/Icons'

interface SimNode extends d3.SimulationNodeDatum {
  id: string
  topic: KnowledgeTopic
}

interface SimLink extends d3.SimulationLinkDatum<SimNode> {
  key: string
  source: SimNode | string
  target: SimNode | string
}

/**
 * 2D D3 Force-Directed Neural Connectome synchronized live with the 3D Brain Universe.
 * Positions the 7 knowledge regions anatomically in lateral orientation (posterior left -> anterior right).
 */
export function KnowledgeGraph2D({
  selectedSlug,
  activeDomain,
  onSelectTopic,
}: {
  selectedSlug: string | null
  activeDomain: DomainId | 'all'
  onSelectTopic: (slug: string) => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const zoomRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const selectedRef = useRef(selectedSlug)
  const domainRef = useRef(activeDomain)
  const aiHighlightSlugs = useAtlasStore((s) => s.aiHighlightSlugs)
  const aiRef = useRef(aiHighlightSlugs)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    selectedRef.current = selectedSlug
    domainRef.current = activeDomain
    aiRef.current = aiHighlightSlugs
  }, [selectedSlug, activeDomain, aiHighlightSlugs])

  useEffect(() => {
    const svgEl = svgRef.current
    const wrapEl = wrapRef.current
    if (!svgEl || !wrapEl) return

    const width = Math.max(wrapEl.clientWidth, 620)
    const height = Math.max(wrapEl.clientHeight, 520)

    const svg = d3.select(svgEl)
    svg.selectAll('*').remove()
    svg.attr('viewBox', `0 0 ${width} ${height}`)
    svg.attr('preserveAspectRatio', 'xMidYMid meet')

    const rootG = svg.append('g')

    // Anatomical lateral brain cluster anchors (Posterior left -> Anterior right)
    const centers = new Map<DomainId, [number, number]>([
      ['technology', [width * 0.78, height * 0.36]],   // Frontal
      ['science', [width * 0.51, height * 0.21]],      // Parietal Crown
      ['philosophy', [width * 0.53, height * 0.48]],   // Callosal Core
      ['psychology', [width * 0.57, height * 0.73]],   // Temporal / Limbic
      ['mathematics', [width * 0.31, height * 0.28]],  // Intraparietal
      ['art', [width * 0.19, height * 0.55]],          // Visual Cortex
      ['history', [width * 0.26, height * 0.78]],      // Memory Stem
    ])

    const nodes: SimNode[] = TOPICS.map((topic) => {
      const c = centers.get(topic.domain) ?? [width / 2, height / 2]
      return {
        id: topic.slug,
        topic,
        x: c[0] + (topic.brainPos[0] % 3) * 18,
        y: c[1] + (topic.brainPos[2] % 3) * 18,
      }
    })

    const links: SimLink[] = getAllTopicEdges().map((e) => ({ key: e.key, source: e.source, target: e.target }))

    // Subtle lateral brain silhouette watermark behind the D3 graph
    rootG
      .append('path')
      .attr(
        'd',
        `M ${width * 0.11},${height * 0.62} C ${width * 0.06},${height * 0.36} ${width * 0.22},${height * 0.1} ${width * 0.5},${height * 0.09} C ${width * 0.78},${height * 0.08} ${width * 0.93},${height * 0.24} ${width * 0.89},${height * 0.5} C ${width * 0.87},${height * 0.62} ${width * 0.73},${height * 0.64} ${width * 0.68},${height * 0.72} C ${width * 0.64},${height * 0.84} ${width * 0.42},${height * 0.88} ${width * 0.34},${height * 0.81} C ${width * 0.24},${height * 0.86} ${width * 0.14},${height * 0.78} ${width * 0.11},${height * 0.62} Z`,
      )
      .attr('fill', '#0D151B')
      .attr('fill-opacity', 0.48)
      .attr('stroke', 'rgba(237,234,225,0.09)')
      .attr('stroke-width', 1.2)

    const hullG = rootG.append('g')
    const labelG = rootG.append('g')
    const linkG = rootG.append('g')
    const nodeG = rootG.append('g')

    const hullPaths = hullG
      .selectAll<SVGPathElement, (typeof DOMAINS)[number]>('path')
      .data(DOMAINS)
      .join('path')
      .attr('fill', (d) => d.accent)
      .attr('fill-opacity', 0.055)
      .attr('stroke', (d) => d.accentLight)
      .attr('stroke-opacity', 0.26)
      .attr('stroke-dasharray', '2 5')
      .attr('stroke-width', 0.9)

    const regionLabels = labelG
      .selectAll<SVGTextElement, (typeof DOMAINS)[number]>('text')
      .data(DOMAINS)
      .join('text')
      .attr('text-anchor', 'middle')
      .attr('font-family', 'Inter Tight, sans-serif')
      .attr('font-size', '11.5px')
      .attr('font-weight', 500)
      .attr('fill', (d) => d.accentLight)
      .text((d) => `${d.label}`)

    const linkPaths = linkG.selectAll<SVGPathElement, SimLink>('path').data(links).join('path').attr('fill', 'none').attr('stroke-linecap', 'round')

    const nodeGroups = nodeG
      .selectAll<SVGGElement, SimNode>('g')
      .data(nodes)
      .join('g')
      .attr('role', 'button')
      .attr('tabindex', 0)
      .attr('aria-label', (d) => `${d.topic.title}, ${DOMAIN_MAP[d.topic.domain].label}`)
      .style('cursor', 'pointer')
      .style('outline', 'none')

    nodeGroups.append('circle').attr('class', 'node-halo').attr('r', 13).attr('fill', 'none').attr('stroke-width', 1)
    nodeGroups.append('circle').attr('class', 'node-bg').attr('r', 7.5).attr('stroke-width', 1.5)
    nodeGroups.append('circle').attr('class', 'core-dot').attr('r', 2.4)
    nodeGroups.append('text').attr('class', 'node-title').attr('x', 0).attr('y', 23).attr('text-anchor', 'middle').attr('font-family', 'Inter Tight, sans-serif').attr('font-size', '11.5px').text((d) => d.topic.title)

    const updateHighlight = (focusId: string | null, domFilter: DomainId | 'all') => {
      const focusNode = focusId ? nodes.find((n) => n.id === focusId) : null
      const neighbors = focusNode ? new Set([focusNode.id, ...focusNode.topic.connections]) : null

      linkPaths
        .attr('stroke', (d) => {
          const s = d.source as SimNode
          const t = d.target as SimNode
          if (focusNode && (s.id === focusNode.id || t.id === focusNode.id)) return '#F7D59C'
          return DOMAIN_MAP[s.topic.domain].accentLight
        })
        .attr('stroke-width', (d) => {
          const s = d.source as SimNode
          const t = d.target as SimNode
          return focusNode && (s.id === focusNode.id || t.id === focusNode.id) ? 1.8 : 0.85
        })
        .attr('stroke-opacity', (d) => {
          const s = d.source as SimNode
          const t = d.target as SimNode
          if (focusNode) return s.id === focusNode.id || t.id === focusNode.id ? 0.92 : 0.08
          if (domFilter !== 'all') return s.topic.domain === domFilter || t.topic.domain === domFilter ? 0.56 : 0.06
          return 0.25
        })

      nodeGroups.style('opacity', (d) => {
        if (aiRef.current.includes(d.id)) return 1
        if (neighbors) return neighbors.has(d.id) ? 1 : 0.22
        if (domFilter !== 'all') return d.topic.domain === domFilter ? 1 : 0.18
        return 1
      })

      nodeGroups.select<SVGCircleElement>('.node-halo')
        .attr('stroke', (d) => (d.id === focusId ? '#F7D59C' : aiRef.current.includes(d.id) ? DOMAIN_MAP[d.topic.domain].accentLight : 'transparent'))
        .attr('stroke-opacity', (d) => (d.id === focusId || aiRef.current.includes(d.id) ? 0.85 : 0))

      nodeGroups.select<SVGCircleElement>('.node-bg')
        .attr('stroke', (d) => (d.id === focusId ? '#F7D59C' : DOMAIN_MAP[d.topic.domain].accentLight))
        .attr('fill', (d) => (d.id === focusId ? DOMAIN_MAP[d.topic.domain].accent : '#0C141A'))

      nodeGroups.select<SVGCircleElement>('.core-dot')
        .attr('fill', (d) => (d.id === focusId ? '#EDEAE1' : DOMAIN_MAP[d.topic.domain].accentLight))

      nodeGroups.select<SVGTextElement>('.node-title')
        .attr('fill', (d) => (d.id === focusId ? '#F7F3EA' : '#DDE0D8'))
        .attr('font-weight', (d) => (d.id === focusId ? 600 : 400))

      hullPaths.attr('stroke-opacity', (d) => (domFilter === 'all' || domFilter === d.id ? 0.26 : 0.06))
    }

    const sim = d3
      .forceSimulation<SimNode>(nodes)
      .force('link', d3.forceLink<SimNode, SimLink>(links).id((d) => d.id).distance(130).strength(0.14))
      .force('charge', d3.forceManyBody().strength(-420))
      .force('collide', d3.forceCollide<SimNode>(68))
      .force('wx', d3.forceX<SimNode>((d) => centers.get(d.topic.domain)?.[0] ?? width / 2).strength(0.32))
      .force('wy', d3.forceY<SimNode>((d) => centers.get(d.topic.domain)?.[1] ?? height / 2).strength(0.32))

    const draw = () => {
      linkPaths.attr('d', (d) => {
        const s = d.source as SimNode
        const t = d.target as SimNode
        const dx = (t.x ?? 0) - (s.x ?? 0)
        const dy = (t.y ?? 0) - (s.y ?? 0)
        const dr = Math.sqrt(dx * dx + dy * dy) * 1.45
        return `M${s.x ?? 0},${s.y ?? 0}A${dr},${dr} 0 0,1 ${t.x ?? 0},${t.y ?? 0}`
      })
      nodeGroups.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
      hullPaths.attr('d', (dom) => {
        const pts: Array<[number, number]> = []
        nodes.filter((n) => n.topic.domain === dom.id).forEach((n) => {
          const x = n.x ?? 0
          const y = n.y ?? 0
          pts.push([x - 52, y - 32], [x + 52, y - 32], [x - 52, y + 48], [x + 52, y + 48])
        })
        const hull = d3.polygonHull(pts)
        return hull ? `M${hull.map((p) => p.join(',')).join('L')}Z` : ''
      })
      regionLabels
        .attr('x', (dom) => d3.mean(nodes.filter((n) => n.topic.domain === dom.id), (n) => n.x ?? 0) ?? width / 2)
        .attr('y', (dom) => (d3.min(nodes.filter((n) => n.topic.domain === dom.id), (n) => n.y ?? 0) ?? height / 2) - 40)
    }

    if (reducedMotion) {
      sim.stop()
      for (let i = 0; i < 180; i++) sim.tick()
      draw()
    } else {
      sim.on('tick', draw)
    }

    nodeGroups
      .call(
        d3.drag<SVGGElement, SimNode>()
          .on('start', (e, d) => { if (!e.active && !reducedMotion) sim.alphaTarget(0.22).restart(); d.fx = d.x; d.fy = d.y })
          .on('drag', (e, d) => { d.fx = e.x; d.fy = e.y; if (reducedMotion) draw() })
          .on('end', (e, d) => { if (!e.active && !reducedMotion) sim.alphaTarget(0); d.fx = null; d.fy = null }),
      )
      .on('click', (e, d) => { e.stopPropagation(); onSelectTopic(d.id) })
      .on('mouseenter', (_e, d) => updateHighlight(d.id, domainRef.current))
      .on('mouseleave', () => updateHighlight(selectedRef.current, domainRef.current))
      .on('keydown', (e: KeyboardEvent, d) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectTopic(d.id) }
      })

    const zoom = d3.zoom<SVGSVGElement, unknown>().scaleExtent([0.45, 2.6]).on('zoom', (e) => rootG.attr('transform', e.transform.toString()))
    zoomRef.current = zoom
    svg.call(zoom)

    updateHighlight(selectedRef.current, domainRef.current)
    const onRefresh = () => updateHighlight(selectedRef.current, domainRef.current)
    svgEl.addEventListener('atlas:refresh', onRefresh)

    return () => {
      sim.stop()
      svgEl.removeEventListener('atlas:refresh', onRefresh)
    }
  }, [onSelectTopic, reducedMotion])

  useEffect(() => {
    svgRef.current?.dispatchEvent(new CustomEvent('atlas:refresh'))
  }, [selectedSlug, activeDomain, aiHighlightSlugs])

  const zoomBy = (k: number) => {
    if (svgRef.current && zoomRef.current) d3.select(svgRef.current).call(zoomRef.current.scaleBy, k)
  }
  const resetZoom = () => {
    if (svgRef.current && zoomRef.current) d3.select(svgRef.current).call(zoomRef.current.transform, d3.zoomIdentity)
  }

  return (
    <div ref={wrapRef} className="relative w-full h-full bg-stage overflow-hidden">
      <svg ref={svgRef} role="img" aria-label="2D neural knowledge map across seven brain regions" className="w-full h-full block touch-none" />
      <div className="absolute bottom-20 md:bottom-5 right-6 flex items-center gap-3 bg-[#0B1216]/94 border border-white/14 px-3 py-1">
        <button type="button" onClick={() => zoomBy(1.25)} aria-label="Zoom in" className="font-mono text-[14px] text-stage-ink hover:text-oxide-soft cursor-pointer px-1">+</button>
        <button type="button" onClick={() => zoomBy(0.8)} aria-label="Zoom out" className="font-mono text-[14px] text-stage-ink hover:text-oxide-soft cursor-pointer px-1">-</button>
        <button type="button" onClick={resetZoom} aria-label="Reset zoom" className="text-stage-muted hover:text-stage-ink cursor-pointer px-1 inline-flex items-center">
          <ResetIcon className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
