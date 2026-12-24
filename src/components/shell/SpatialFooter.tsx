import { Link } from 'react-router-dom'
import { DOMAINS } from '../../data/domains'
import { TOPICS } from '../../data/topics'
import { OrbitMark } from '../primitives/Icons'

export function SpatialFooter() {
  return (
    <footer className="bg-[#06090C] text-stage-ink border-t border-white/10 relative z-10">
      <div className="atlas-container py-12 grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="inline-flex items-center gap-2.5 text-stage-ink">
            <OrbitMark className="w-4 h-4 text-oxide-soft" />
            <span className="font-display text-[12px] font-semibold tracking-[0.18em]">ATLAS ZERO</span>
          </div>
          <p className="text-[13.5px] leading-[1.6] text-stage-muted max-w-[44ch]">
            {TOPICS.length} curated topics mapped across seven neural regions. Bookmarks, study sets,
            and reading notes stay locally in this browser.
          </p>
        </div>

        <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 md:justify-self-end md:min-w-[420px]">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-display text-[12px] font-medium text-stage-muted mb-1">Navigate</h2>
            <Link to="/" className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors">Discover</Link>
            <Link to="/universe?mode=3d" className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors">3D Brain</Link>
            <Link to="/universe?mode=2d" className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors">2D Map</Link>
            <Link to="/paths" className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors">Paths</Link>
            <Link to="/collections" className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors">Collections</Link>
          </div>
          <div className="flex flex-col gap-1.5 col-span-1 sm:col-span-2">
            <h2 className="font-display text-[12px] font-medium text-stage-muted mb-1">Brain regions</h2>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
              {DOMAINS.map((d) => (
                <Link
                  key={d.id}
                  to={`/explore?domain=${d.id}`}
                  className="text-[13.5px] text-stage-ink/90 hover:text-oxide-soft transition-colors"
                >
                  {d.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="atlas-container py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-stage-muted">
          <span>Saved locally in this browser</span>
          <span>Press Ctrl+K to search or Ctrl+J for Atlas AI</span>
        </div>
      </div>
    </footer>
  )
}
