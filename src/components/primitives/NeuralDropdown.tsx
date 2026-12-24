import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

export interface NeuralOption {
  value: string
  label: string
  description?: string
  meta?: string
  accent?: string
  connections?: string[]
  disabled?: boolean
}

function NeuralChevron({ open, className }: { open: boolean; className?: string }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
      className={cn(
        'shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]',
        open && 'rotate-180',
        className,
      )}
    >
      <path d="M2.5 5.25L7 9.25L11.5 5.25" stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
      <circle cx="7" cy="9.25" r="1.25" fill="currentColor" />
    </svg>
  )
}

/**
 * Custom computational-neuroscience select dropdown replacing every native <select>.
 * Features a vertical synaptic spine, axon node indicators per option, smooth
 * expand/collapse animation, full keyboard navigation, Escape focus-restore, and
 * click-outside dismissal.
 */
export function NeuralSelect({
  label,
  value,
  options,
  onChange,
  placeholder = 'Select option',
  id,
  align = 'left',
  side = 'bottom',
  disabled = false,
  className,
  containerClassName,
  menuClassName,
  ariaLabel,
}: {
  label?: string
  value: string
  options: NeuralOption[]
  onChange: (value: string) => void
  placeholder?: string
  id?: string
  align?: 'left' | 'right'
  side?: 'bottom' | 'top'
  disabled?: boolean
  className?: string
  containerClassName?: string
  menuClassName?: string
  ariaLabel?: string
}) {
  const autoId = useId()
  const triggerId = id ?? autoId
  const listboxId = `${triggerId}-listbox`
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const [open, setOpen] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [activeIdx, setActiveIdx] = useState(() =>
    Math.max(0, options.findIndex((o) => o.value === value)),
  )
  const exitTimerRef = useRef<number | null>(null)

  const selected = options.find((o) => o.value === value) ?? null
  const rendered = open || exiting

  const setOpenState = (next: boolean) => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = null
    }
    if (next) {
      setExiting(false)
      const idx = options.findIndex((o) => o.value === value)
      setActiveIdx(idx >= 0 ? idx : 0)
      setOpen(true)
    } else if (open) {
      setOpen(false)
      setExiting(true)
      exitTimerRef.current = window.setTimeout(() => {
        setExiting(false)
        exitTimerRef.current = null
      }, 200)
    }
  }

  useEffect(() => () => {
    if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current)
  }, [])

  // Click outside + Escape closes and restores focus cleanly
  useEffect(() => {
    if (!open) return
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenState(false)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        setOpenState(false)
        triggerRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKey, true)
    }
  })

  // Keep active keyboard option scrolled into view
  useEffect(() => {
    if (!open || !listRef.current) return
    const activeEl = listRef.current.querySelector<HTMLElement>(`[data-option-idx="${activeIdx}"]`)
    activeEl?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIdx])

  const commit = (idx: number) => {
    const opt = options[idx]
    if (!opt || opt.disabled) return
    onChange(opt.value)
    setOpenState(false)
    triggerRef.current?.focus()
  }

  const move = (delta: number) => {
    if (!options.length) return
    let next = activeIdx
    for (let i = 0; i < options.length; i++) {
      next = (next + delta + options.length) % options.length
      if (!options[next].disabled) break
    }
    setActiveIdx(next)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setOpenState(true)
      }
      return
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      move(1)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      move(-1)
    } else if (e.key === 'Home') {
      e.preventDefault()
      setActiveIdx(0)
    } else if (e.key === 'End') {
      e.preventDefault()
      setActiveIdx(Math.max(0, options.length - 1))
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      commit(activeIdx)
    } else if (e.key === 'Tab') {
      setOpenState(false)
    }
  }

  const activeOptId = open && options[activeIdx] ? `${listboxId}-opt-${activeIdx}` : undefined
  const activeAccent = selected?.accent ?? '#D97A54'

  return (
    <div ref={wrapRef} className={cn('relative flex flex-col gap-1', containerClassName)}>
      {label && (
        <label htmlFor={triggerId} className="font-display text-[12px] font-medium text-stage-muted">
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={activeOptId}
        aria-label={ariaLabel}
        onClick={() => setOpenState(!open)}
        onKeyDown={handleKeyDown}
        className={cn(
          'group relative w-full min-h-[44px] flex items-center justify-between gap-3 bg-[#0B1217]/80 border-b px-3 py-2 text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
          open ? 'border-oxide-soft bg-[#0F1920]' : 'border-white/22 hover:border-white/50 hover:bg-[#0F181F]/80',
          className,
        )}
      >
        <span className="flex items-center gap-2.5 min-w-0">
          <span
            className="inline-block w-1.5 h-1.5 shrink-0 transition-transform duration-300"
            style={{
              backgroundColor: activeAccent,
              transform: open ? 'rotate(45deg) scale(1.2)' : 'rotate(45deg)',
            }}
            aria-hidden="true"
          />
          <span className={cn('font-display text-[13.5px] truncate', selected ? 'text-stage-ink' : 'text-stage-muted')}>
            {selected ? selected.label : placeholder}
          </span>
          {selected?.meta && (
            <span className="hidden sm:inline font-mono text-[10.5px] text-stage-muted/85 shrink-0">
              {selected.meta}
            </span>
          )}
        </span>
        <NeuralChevron open={open} className={open ? 'text-oxide-soft' : 'text-stage-muted group-hover:text-stage-ink'} />
      </button>

      {rendered && (
        <div
          id={listboxId}
          ref={listRef}
          role="listbox"
          aria-label={label ?? ariaLabel ?? 'Options'}
          data-state={open ? 'open' : 'closed'}
          style={{ backgroundColor: 'rgba(9, 16, 21, 0.98)' }}
          className={cn(
            'neural-menu absolute z-50 min-w-full w-max max-w-[min(390px,calc(100vw-2rem))] max-h-[min(420px,62dvh)] overflow-y-auto backdrop-blur-md border border-white/15 py-2 shadow-[0_18px_48px_rgba(0,0,0,0.78)]',
            side === 'top' ? 'bottom-[calc(100%+6px)] origin-bottom' : 'top-[calc(100%+6px)] origin-top',
            align === 'right' ? 'right-0' : 'left-0',
            !open && 'pointer-events-none',
            menuClassName,
          )}
        >
          {/* Vertical synaptic spine connecting every option node */}
          <div className="relative pl-5 pr-2">
            <span
              aria-hidden="true"
              className="absolute left-[13px] top-2 bottom-2 w-px bg-gradient-to-b from-white/5 via-white/22 to-white/5"
            />
            {options.map((opt, idx) => {
              const isSelected = opt.value === value
              const isActive = idx === activeIdx
              const dotColor = opt.accent ?? (isSelected ? '#EBA687' : '#8F9AA1')
              return (
                <div
                  key={opt.value}
                  id={`${listboxId}-opt-${idx}`}
                  data-option-idx={idx}
                  role="option"
                  aria-selected={isSelected}
                  aria-disabled={opt.disabled || undefined}
                  onMouseEnter={() => {
                    if (!opt.disabled) setActiveIdx(idx)
                  }}
                  onClick={() => commit(idx)}
                  className={cn(
                    'group relative flex flex-col gap-0.5 pl-4 pr-3 py-2.5 transition-colors cursor-pointer select-none',
                    opt.disabled && 'opacity-35 cursor-not-allowed',
                    isActive ? 'bg-white/[0.06]' : 'hover:bg-white/[0.04]',
                  )}
                >
                  {/* Axon branch connecting spine to active option */}
                  <span
                    aria-hidden="true"
                    className="absolute left-[-7px] top-[18px] h-px transition-all duration-200"
                    style={{
                      width: isActive || isSelected ? '15px' : '9px',
                      backgroundColor: isSelected || isActive ? dotColor : 'rgba(237,234,225,0.2)',
                    }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-[-10px] top-[15.5px] w-[5.5px] h-[5.5px] transition-all duration-200"
                    style={{
                      backgroundColor: isSelected ? dotColor : isActive ? '#0A1116' : '#0A1116',
                      border: `1.25px solid ${isSelected || isActive ? dotColor : 'rgba(237,234,225,0.34)'}`,
                      transform: isSelected ? 'rotate(45deg) scale(1.15)' : 'rotate(45deg)',
                    }}
                  />

                  <div className="flex items-baseline justify-between gap-6">
                    <span
                      className={cn(
                        'font-display text-[13.5px] leading-snug transition-colors',
                        isSelected ? 'text-stage-ink font-medium' : isActive ? 'text-stage-ink' : 'text-stage-ink/85',
                      )}
                    >
                      {opt.label}
                    </span>
                    {opt.meta && (
                      <span
                        className="font-mono text-[10.5px] shrink-0"
                        style={{ color: isSelected || isActive ? dotColor : '#8F9AA1' }}
                      >
                        {opt.meta}
                      </span>
                    )}
                  </div>

                  {opt.description && (
                    <span className="text-[11.5px] leading-[1.45] text-stage-muted line-clamp-2">
                      {opt.description}
                    </span>
                  )}

                  {opt.connections && opt.connections.length > 0 && (isActive || isSelected) && (
                    <span className="text-[10.5px] font-mono text-stage-muted/85 pt-0.5 truncate">
                      links: {opt.connections.slice(0, 3).join(', ')}
                    </span>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

/**
 * Reusable computational-neuroscience floating popover panel for compact settings
 * (soundscape mixer, AI voice controls, tag clouds).
 */
export function NeuralPopover({
  open,
  onClose,
  trigger,
  title,
  subtitle,
  align = 'right',
  side = 'bottom',
  widthClass = 'w-[288px]',
  children,
}: {
  open: boolean
  onClose: () => void
  trigger: ReactNode
  title: string
  subtitle?: string
  align?: 'left' | 'right'
  side?: 'bottom' | 'top'
  widthClass?: string
  children: ReactNode
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const [prevOpen, setPrevOpen] = useState(open)
  const [exiting, setExiting] = useState(false)

  if (prevOpen !== open) {
    setPrevOpen(open)
    if (!open) setExiting(true)
    else setExiting(false)
  }

  const rendered = open || exiting

  useEffect(() => {
    if (!exiting) return
    const timer = window.setTimeout(() => setExiting(false), 200)
    return () => window.clearTimeout(timer)
  }, [exiting])

  useEffect(() => {
    if (!open) return
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        e.stopPropagation()
        onClose()
      }
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKey, true)
    }
  }, [open, onClose])

  return (
    <div ref={wrapRef} className="relative">
      {trigger}
      {rendered && (
        <div
          role="dialog"
          aria-label={title}
          data-state={open ? 'open' : 'closed'}
          style={{ backgroundColor: 'rgba(9, 16, 21, 0.98)' }}
          className={cn(
            'neural-menu absolute z-50 max-w-[calc(100vw-2rem)] backdrop-blur-md border border-white/15 border-t border-t-oxide/70 shadow-[0_20px_56px_rgba(0,0,0,0.82)]',
            side === 'top' ? 'bottom-[calc(100%+10px)] origin-bottom' : 'top-[calc(100%+10px)] origin-top',
            align === 'right' ? 'right-0' : 'left-0',
            widthClass,
            !open && 'pointer-events-none',
          )}
        >
          <div className="px-4 py-3 border-b border-white/10 flex items-baseline justify-between gap-3">
            <span className="font-serif text-[20px] leading-none text-stage-ink">{title}</span>
            {subtitle && <span className="font-mono text-[10px] text-stage-muted truncate">{subtitle}</span>}
          </div>
          <div className="p-4">{children}</div>
        </div>
      )}
    </div>
  )
}
