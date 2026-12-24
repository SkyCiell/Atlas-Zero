import { DOMAINS } from '../../data/domains'
import type { DomainId } from '../../data/types'
import { cn } from '../../lib/cn'

/**
 * Compact lateral brain region selector SVG replacing the old architectural floorplan minimap.
 * Click any anatomical zone to transition the 3D camera directly to that knowledge domain.
 */
export function BrainRegionMap({
  activeDomain,
  onSelectRegion,
}: {
  activeDomain: DomainId | 'all'
  onSelectRegion: (domain: DomainId | 'all') => void
}) {
  // Mapped cleanly into side-profile SVG coordinates (+X anterior right, -X posterior left)
  const regionNodes: Array<{ id: DomainId; cx: number; cy: number; r: number }> = [
    { id: 'technology', cx: 148, cy: 52, r: 16 }, // Anterior Frontal
    { id: 'science', cx: 98, cy: 30, r: 15 },     // Superior Parietal Crown
    { id: 'philosophy', cx: 102, cy: 62, r: 11 }, // Callosal Core
    { id: 'psychology', cx: 108, cy: 84, r: 14 }, // Temporal / Limbic
    { id: 'mathematics', cx: 66, cy: 40, r: 12 }, // Intraparietal Bridge
    { id: 'art', cx: 48, cy: 66, r: 11 },         // Visual Cortex (Occipito-Temporal)
    { id: 'history', cx: 62, cy: 92, r: 12 },     // Cerebellar / Occipital Memory Stem
  ]

  return (
    <div className="bg-[#0B1216]/88 border border-white/12 p-3 w-[206px]">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-display text-[11px] text-stage-muted">Brain map</span>
        <button
          type="button"
          onClick={() => onSelectRegion('all')}
          className={cn(
            'font-display text-[10.5px] cursor-pointer transition-colors',
            activeDomain === 'all' ? 'text-oxide-soft' : 'text-stage-muted hover:text-stage-ink',
          )}
        >
          Full
        </button>
      </div>

      <svg viewBox="0 0 196 122" role="img" aria-label="Lateral brain region navigation map" className="w-full h-auto block">
        {/* Recognizable minimalist lateral brain contour (+X right = Frontal) */}
        <path
          d="M 38 72 C 26 56, 36 28, 66 20 C 98 11, 138 14, 158 34 C 174 50, 174 74, 156 80 C 142 84, 134 78, 126 84 C 118 92, 92 98, 76 86 C 68 82, 54 88, 38 72 Z"
          fill="#121C22"
          stroke="rgba(237,234,225,0.22)"
          strokeWidth="1"
        />
        {/* Cerebellum & stem root contour */}
        <path
          d="M 52 84 C 48 96, 62 104, 78 96 C 82 104, 82 114, 76 118"
          fill="none"
          stroke="rgba(140,163,151,0.45)"
          strokeWidth="1.2"
        />

        {regionNodes.map((n) => {
          const dom = DOMAINS.find((d) => d.id === n.id)!
          const isActive = activeDomain === n.id
          return (
            <g
              key={n.id}
              role="button"
              tabIndex={0}
              aria-label={`Focus ${dom.label} (${dom.regionName})`}
              className="cursor-pointer outline-none"
              onClick={() => onSelectRegion(n.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  onSelectRegion(n.id)
                }
              }}
            >
              <circle
                cx={n.cx}
                cy={n.cy}
                r={isActive ? n.r + 1.5 : n.r}
                fill={dom.accent}
                fillOpacity={isActive ? 0.58 : 0.2}
                stroke={isActive ? dom.accentLight : dom.accent}
                strokeOpacity={isActive ? 1 : 0.55}
                strokeWidth={isActive ? 1.5 : 0.9}
              />
              <circle cx={n.cx} cy={n.cy} r={2.3} fill={isActive ? '#F7F3EA' : dom.accentLight} />
            </g>
          )
        })}
      </svg>

      <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono text-stage-muted/80">
        <span>Posterior</span>
        <span>Anterior</span>
      </div>
    </div>
  )
}
