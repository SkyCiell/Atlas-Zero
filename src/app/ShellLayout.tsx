import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useLenis } from '../hooks/useLenis'
import { SpatialChrome } from '../components/shell/SpatialChrome'
import { SpatialFooter } from '../components/shell/SpatialFooter'
import { QuickSearchOverlay } from '../components/shell/QuickSearchOverlay'
import { AtlasAIPanel } from '../components/ai/AtlasAIPanel'

export function ShellLayout() {
  const { pathname } = useLocation()
  const isFullscreenCanvas = pathname === '/universe'
  const isDiscoverTour = pathname === '/'

  useLenis(!isFullscreenCanvas)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <div className={isFullscreenCanvas ? 'h-dvh w-full overflow-hidden bg-stage text-stage-ink' : 'min-h-dvh flex flex-col bg-stage text-stage-ink relative'}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <SpatialChrome fullscreen={isFullscreenCanvas} />

      <main
        id="main-content"
        className={
          isFullscreenCanvas
            ? 'relative w-full h-[calc(100dvh-56px)] mt-[56px] overflow-hidden'
            : 'flex-1 w-full pb-20 md:pb-24'
        }
      >
        <Outlet />
      </main>

      {!isFullscreenCanvas && !isDiscoverTour && <SpatialFooter />}
      <QuickSearchOverlay />
      <AtlasAIPanel />
    </div>
  )
}
