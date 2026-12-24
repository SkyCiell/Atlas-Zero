import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { cn } from '../../lib/cn'
import { useAtlasStore } from '../../store/useAtlasStore'
import { CloseIcon, MenuIcon, OrbitMark, SearchIcon } from '../primitives/Icons'
import { AudioControl } from './AudioControl'

const PRIMARY_LINKS = [
  { to: '/', label: 'Discover', end: true },
  { to: '/universe', label: 'Universe', end: false },
  { to: '/explore', label: 'Explore', end: false },
  { to: '/paths', label: 'Paths', end: false },
  { to: '/collections', label: 'Collections', end: false },
] as const

export function SpatialChrome({ fullscreen = false }: { fullscreen?: boolean }) {
  const location = useLocation()
  const routeKey = `${location.pathname}${location.search}`
  const [openKey, setOpenKey] = useState<string | null>(null)

  const openCommand = useAtlasStore((s) => s.openCommand)
  const toggleAi = useAtlasStore((s) => s.toggleAi)
  const isAiOpen = useAtlasStore((s) => s.isAiOpen)
  const savedCount = useAtlasStore((s) => s.bookmarkedSlugs.length)
  const profile = useAtlasStore((s) => s.profile)
  const menuOpen = openKey === routeKey

  useEffect(() => {
    if (!menuOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenKey(null)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const firstName = profile?.name ? profile.name.split(/\s+/)[0] : null
  const showBottomDock = !fullscreen

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#070B0E]/92 text-stage-ink border-b border-white/10">
        <div className="atlas-container flex h-[56px] items-center justify-between gap-4">
          <Link
            to="/"
            className="inline-flex min-h-[40px] items-center gap-2.5 text-stage-ink hover:text-oxide-soft transition-colors shrink-0"
          >
            <OrbitMark className="w-[18px] h-[18px] text-oxide-soft" />
            <span className="font-display text-[13px] font-semibold tracking-[0.18em]">
              ATLAS ZERO
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={toggleAi}
              aria-expanded={isAiOpen}
              aria-label="Open Atlas AI (Control or Command J)"
              className={cn(
                'inline-flex min-h-[34px] items-center px-3.5 font-display text-[12.5px] font-medium cursor-pointer transition-colors border',
                isAiOpen
                  ? 'bg-oxide text-[#070B0E] border-oxide'
                  : 'bg-[#0E161C] text-stage-ink border-oxide/55 hover:bg-oxide hover:text-[#070B0E] hover:border-oxide',
              )}
            >
              Atlas AI
            </button>

            <div className="[&_button]:text-stage-muted [&_button:hover]:text-stage-ink">
              <AudioControl />
            </div>

            <button
              type="button"
              onClick={openCommand}
              aria-label="Search (Control or Command K)"
              className="inline-flex min-h-[36px] items-center gap-1.5 font-display text-[12.5px] text-stage-muted hover:text-stage-ink cursor-pointer transition-colors"
            >
              <SearchIcon className="w-[15px] h-[15px] shrink-0" />
              <span className="hidden sm:inline">Search</span>
            </button>

            <Link
              to="/auth"
              className="hidden sm:inline-flex arch-link min-h-[36px] items-center font-display text-[12.5px] text-stage-ink hover:text-oxide-soft transition-colors"
            >
              {firstName ?? 'Account'}
            </Link>

            <button
              type="button"
              onClick={() => setOpenKey(menuOpen ? null : routeKey)}
              aria-expanded={menuOpen}
              aria-controls="arch-mobile-drawer"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className={cn(
                'inline-flex min-h-[36px] items-center gap-1.5 font-display text-[12.5px] text-stage-ink cursor-pointer',
                !fullscreen && 'md:hidden',
              )}
            >
              {menuOpen ? <CloseIcon className="w-4 h-4" /> : <MenuIcon className="w-4 h-4" />}
              <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
            </button>
          </div>
        </div>
      </header>

      {showBottomDock && (
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-40 items-center gap-1 bg-[#0B1216]/95 text-stage-ink border border-white/14 border-t border-t-oxide/65 px-2 py-1.5"
        >
          {PRIMARY_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'inline-flex items-center gap-1.5 px-4 py-2 font-display text-[12.5px] transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-oxide text-[#070B0E] font-medium'
                    : 'text-stage-muted hover:text-stage-ink hover:bg-white/6',
                )
              }
            >
              <span>{item.label}</span>
              {item.to === '/collections' && savedCount > 0 && (
                <span className="font-mono tabular-nums text-[10px] opacity-85">{savedCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
      )}

      {menuOpen && (
        <div id="arch-mobile-drawer" className="fixed inset-x-0 top-[56px] bottom-0 z-50 bg-stage text-stage-ink border-t border-white/10 overflow-y-auto">
          <nav aria-label="Site directory" className="atlas-container py-12 flex flex-col max-w-[680px]">
            {[...PRIMARY_LINKS, { to: '/search', label: 'Search', end: false }].map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setOpenKey(null)}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-[68px] items-baseline justify-between border-b border-white/12 py-4',
                    isActive ? 'text-oxide-soft' : 'text-stage-ink hover:text-oxide-soft',
                  )
                }
              >
                <span className="font-serif text-[42px] leading-none">{item.label}</span>
                {item.to === '/collections' && savedCount > 0 && (
                  <span className="font-mono text-[11px] tabular-nums text-oxide-soft">{savedCount}</span>
                )}
              </NavLink>
            ))}
            <Link
              to="/auth"
              onClick={() => setOpenKey(null)}
              className="mt-10 flex min-h-[48px] items-center justify-between border-b border-white/25 pb-2 font-display text-[15px] text-stage-ink"
            >
              <span>{profile ? profile.name : 'Account'}</span>
              <span className="font-display text-[13px] text-oxide-soft">Open</span>
            </Link>
          </nav>
        </div>
      )}
    </>
  )
}
