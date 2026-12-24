import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { LinkProps } from 'react-router-dom'
import { cn } from '../../lib/cn'

type Tone = 'ink' | 'oxide' | 'outline' | 'ghost' | 'danger' | 'text' | 'inverse'
type Size = 'md' | 'sm' | 'icon'

const toneClass: Record<Tone, string> = {
  ink: 'bg-ink text-gallery border border-ink hover:bg-ink-soft font-medium',
  oxide: 'bg-oxide text-gallery border border-oxide hover:bg-oxide-hover hover:border-oxide-hover font-medium',
  outline: 'bg-transparent text-ink border border-white/24 hover:border-oxide-soft hover:text-oxide-soft',
  ghost: 'bg-transparent text-slate border border-transparent hover:text-ink',
  danger: 'bg-transparent text-danger border border-danger/55 hover:border-danger hover:bg-danger-bg',
  text: 'bg-transparent text-ink border-0 px-0 underline underline-offset-[5px] decoration-white/35 hover:decoration-oxide-soft hover:text-oxide-soft',
  inverse: 'bg-paper text-ink border border-white/24 hover:border-oxide-soft hover:text-oxide-soft font-medium',
}

const sizeClass: Record<Size, string> = {
  md: 'min-h-[44px] px-5 py-2 text-[13.5px] tracking-[0.01em] gap-2.5 rounded-none',
  sm: 'min-h-[38px] px-3.5 py-1.5 text-[12.5px] tracking-[0.01em] gap-2 rounded-none',
  icon: 'min-h-[40px] min-w-[40px] p-2 rounded-none',
}

function buildClass(tone: Tone, size: Size, className?: string) {
  return cn(
    'inline-flex items-center justify-center font-display whitespace-nowrap cursor-pointer transition-colors duration-200 disabled:opacity-40 disabled:cursor-not-allowed leading-none',
    toneClass[tone],
    tone === 'text' ? 'min-h-[36px] sm:min-h-0 py-1 text-[13.5px] gap-1.5' : sizeClass[size],
    className,
  )
}

export function ActionButton({
  tone = 'outline',
  size = 'md',
  type = 'button',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: Tone
  size?: Size
  children: ReactNode
}) {
  return (
    <button type={type} className={buildClass(tone, size, className)} {...props}>
      {children}
    </button>
  )
}

export function ActionLink({
  tone = 'outline',
  size = 'md',
  className,
  children,
  ...props
}: LinkProps & {
  tone?: Tone
  size?: Size
  children: ReactNode
}) {
  return (
    <Link className={buildClass(tone, size, className)} {...props}>
      {children}
    </Link>
  )
}
