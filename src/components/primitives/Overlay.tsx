import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { CloseIcon } from './Icons'

export function Overlay({
  open,
  onClose,
  title,
  description,
  maxWidthClass = 'max-w-xl',
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  description?: string
  maxWidthClass?: string
  children: ReactNode
}) {
  const boxRef = useRef<HTMLDivElement>(null)
  const lastFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    lastFocusRef.current = document.activeElement as HTMLElement | null
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const timer = window.setTimeout(() => {
      boxRef.current?.querySelector<HTMLElement>('input, button, a[href], select, textarea')?.focus()
    }, 15)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        onClose()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
      lastFocusRef.current?.focus()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[11dvh] pb-6 bg-black/78"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        ref={boxRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          'w-full rounded-none bg-paper border border-white/14 flex flex-col max-h-[80dvh] overflow-hidden shadow-2xl shadow-black/60',
          maxWidthClass,
        )}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-hairline">
          <div className="min-w-0">
            <h2 className="font-serif text-[26px] leading-none text-ink">{title}</h2>
            {description && <p className="text-[13px] text-ash mt-1.5">{description}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex min-h-[40px] min-w-[40px] -my-1 -mr-2 items-center justify-center text-slate hover:text-ink cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
        <div className="overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}
