import { useEffect, useRef } from 'react'
import * as d3 from 'd3'
import { DOMAINS } from '../../data/domains'
import type { DomainId } from '../../data/types'

export function ClusterDistributionD3({
  counts,
}: {
  counts: Record<DomainId, number>
  dark?: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    const svgEl = svgRef.current
    if (!svgEl) return
    const width = 420
    const height = 168
    const margin = { top: 4, right: 32, bottom: 4, left: 102 }
    const innerW = width - margin.left - margin.right
    const innerH = height - margin.top - margin.bottom

    const rows = DOMAINS.map((d) => ({
      label: d.label,
      accent: d.accentLight,
      value: counts[d.id] ?? 0,
    }))
    const maxVal = Math.max(1, d3.max(rows, (d) => d.value) ?? 1)
    const x = d3.scaleLinear().domain([0, maxVal]).range([0, innerW])
    const y = d3.scaleBand().domain(rows.map((r) => r.label)).range([0, innerH]).padding(0.45)

    const svg = d3.select(svgEl)
    svg.selectAll('*').remove()
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    g.selectAll('text.lbl').data(rows).join('text').attr('x', -12).attr('y', (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 4).attr('text-anchor', 'end').attr('fill', '#9BA5AB').attr('font-family', 'Inter Tight, sans-serif').attr('font-size', '11.5px').text((d) => d.label)
    g.selectAll('rect.track').data(rows).join('rect').attr('x', 0).attr('y', (d) => y(d.label) ?? 0).attr('width', innerW).attr('height', y.bandwidth()).attr('fill', 'rgba(237,234,225,0.08)')
    g.selectAll('rect.bar').data(rows).join('rect').attr('x', 0).attr('y', (d) => y(d.label) ?? 0).attr('width', (d) => x(d.value)).attr('height', y.bandwidth()).attr('fill', (d) => (d.value > 0 ? d.accent : 'transparent'))
    g.selectAll('text.val').data(rows).join('text').attr('x', (d) => x(d.value) + 10).attr('y', (d) => (y(d.label) ?? 0) + y.bandwidth() / 2 + 4).attr('fill', '#EDEAE1').attr('font-family', 'IBM Plex Mono, monospace').attr('font-size', '11px').text((d) => String(d.value))
  }, [counts])

  return (
    <div>
      <p className="font-display text-[12px] font-medium text-stage-muted mb-2.5">
        Topics by brain region
      </p>
      <svg ref={svgRef} viewBox="0 0 420 168" role="img" aria-label="Search result counts across all seven brain regions" className="w-full max-w-[420px] h-auto block" />
    </div>
  )
}
