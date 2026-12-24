import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ActionLink } from '../components/primitives/Action'

export function NotFoundPage() {
  useDocumentTitle('Not Found')

  return (
    <div className="atlas-container pt-28 pb-24 min-h-[70dvh] flex flex-col justify-center bg-stage text-stage-ink">
      <p className="font-serif text-[clamp(5.5rem,18vw,12rem)] leading-[0.82] tracking-[-0.04em] text-white/14 tabular-nums select-none" aria-hidden="true">
        404
      </p>
      <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.6rem)] leading-[1.04] text-stage-ink mt-4 max-w-[20ch]">
        Page not found.
      </h1>
      <p className="text-[15.5px] leading-[1.65] text-stage-muted max-w-[46ch] mt-4">
        There is no page at this address. Return home or open the 3D brain universe.
      </p>
      <div className="flex flex-wrap items-center gap-6 mt-8">
        <ActionLink to="/" tone="oxide">
          Return home
        </ActionLink>
        <ActionLink to="/universe?mode=3d" tone="text">
          Open 3D Brain
        </ActionLink>
      </div>
    </div>
  )
}
