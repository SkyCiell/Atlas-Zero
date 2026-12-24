import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { AlertIcon, ResetIcon } from './Icons'
import { ActionButton } from './Action'

export function LoadingPanel({ label = 'Preparing gallery module...' }: { label?: string }) {
  return (
    <div role="status" aria-live="polite" className="border-t border-b border-hairline py-14 flex flex-col gap-3 items-start">
      <p className="font-serif text-[24px] text-ink">{label}</p>
      <div className="w-36 h-px bg-hairline relative overflow-hidden">
        <div className="h-full w-1/2 bg-oxide" />
      </div>
    </div>
  )
}

export function EmptyPanel({
  title,
  description,
  action,
  className,
}: {
  title: string
  description: string
  action?: ReactNode
  className?: string
}) {
  return (
    <div className={cn('py-14 flex flex-col items-start gap-4 max-w-[56ch] border-t border-hairline', className)}>
      <h3 className="font-serif text-[32px] leading-[1.08] text-ink">{title}</h3>
      <p className="text-[15px] leading-[1.65] text-slate">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  )
}

export function ErrorPanel({
  title = 'Module unavailable',
  message,
  onRetry,
}: {
  title?: string
  message: string
  onRetry?: () => void
}) {
  return (
    <div role="alert" className="border-l-2 border-danger bg-danger-bg px-6 py-5 flex flex-col items-start gap-3 max-w-[60ch]">
      <div className="flex items-center gap-2 text-danger">
        <AlertIcon className="w-4 h-4 shrink-0" />
        <h3 className="font-display text-[14px] font-medium">{title}</h3>
      </div>
      <p className="text-[14px] leading-[1.6] text-ink">{message}</p>
      {onRetry && (
        <ActionButton tone="outline" size="sm" onClick={onRetry}>
          <ResetIcon className="w-3.5 h-3.5" />
          <span>Retry</span>
        </ActionButton>
      )}
    </div>
  )
}
