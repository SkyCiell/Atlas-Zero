import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

/**
 * Minimal architectural pavilion glyph for ATLAS ZERO.
 */
export function OrbitMark({ className = 'w-5 h-5', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="3" width="18" height="18" stroke="currentColor" strokeWidth="1.25" />
      <circle cx="12" cy="12" r="4.2" stroke="#A23722" strokeWidth="1.35" />
      <line x1="12" y1="3" x2="12" y2="21" stroke="currentColor" strokeWidth="0.75" strokeOpacity="0.45" />
    </svg>
  )
}

export function SearchIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <circle cx="6.8" cy="6.8" r="4.5" stroke="currentColor" strokeWidth="1.25" />
      <line x1="10.2" y1="10.2" x2="14" y2="14" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

export function BookmarkIcon({ filled = false, className = 'w-4 h-4', ...props }: IconProps & { filled?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M3.5 2H12.5V14L8 10.9L3.5 14V2Z" stroke="currentColor" strokeWidth="1.25" fill={filled ? 'currentColor' : 'none'} />
    </svg>
  )
}

export function CloseIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="3" y1="3" x2="13" y2="13" stroke="currentColor" strokeWidth="1.25" />
      <line x1="13" y1="3" x2="3" y2="13" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

export function MenuIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="2" y1="5" x2="14" y2="5" stroke="currentColor" strokeWidth="1.25" />
      <line x1="2" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

export function CubeIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <polygon points="8,1.5 14,4.8 14,11.2 8,14.5 2,11.2 2,4.8" stroke="currentColor" strokeWidth="1.2" />
      <polyline points="2,4.8 8,8 14,4.8" stroke="currentColor" strokeWidth="1.1" />
      <line x1="8" y1="8" x2="8" y2="14.5" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  )
}

export function GraphIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="3.5" y1="4.5" x2="12" y2="3.5" stroke="currentColor" strokeWidth="1.1" />
      <line x1="3.5" y1="4.5" x2="7.5" y2="12" stroke="currentColor" strokeWidth="1.1" />
      <line x1="12" y1="3.5" x2="7.5" y2="12" stroke="currentColor" strokeWidth="1.1" />
      <circle cx="3.5" cy="4.5" r="1.7" fill="currentColor" />
      <circle cx="12" cy="3.5" r="1.7" fill="currentColor" />
      <circle cx="7.5" cy="12" r="1.7" fill="currentColor" />
    </svg>
  )
}

export function ArrowRightIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="2" y1="8" x2="13" y2="8" stroke="currentColor" strokeWidth="1.2" />
      <polyline points="9,4 13,8 9,12" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function PlusIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="8" y1="2.5" x2="8" y2="13.5" stroke="currentColor" strokeWidth="1.2" />
      <line x1="2.5" y1="8" x2="13.5" y2="8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function CheckIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <polyline points="2.5,8.5 6.2,12 13.5,4" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function TrashIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="2.5" y1="4" x2="13.5" y2="4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5.5 4V2.5H10.5V4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M4 4L4.7 13.5H11.3L12 4" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function AlertIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <polygon points="8,2 14,13 2,13" stroke="currentColor" strokeWidth="1.2" />
      <line x1="8" y1="6" x2="8" y2="9.3" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="11.2" r="0.7" fill="currentColor" />
    </svg>
  )
}

export function ResetIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M13 8A5 5 0 1 1 11.4 4.3" stroke="currentColor" strokeWidth="1.2" />
      <polyline points="11.5,1.8 11.5,4.5 8.8,4.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function DownloadIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="8" y1="2.5" x2="8" y2="10.5" stroke="currentColor" strokeWidth="1.2" />
      <polyline points="4.5,7.5 8,11 11.5,7.5" stroke="currentColor" strokeWidth="1.2" />
      <line x1="2.5" y1="13.5" x2="13.5" y2="13.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function EyeIcon({ off = false, className = 'w-4 h-4', ...props }: IconProps & { off?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M1.5 8C3 4.8 5.4 3.5 8 3.5C10.6 3.5 13 4.8 14.5 8C13 11.2 10.6 12.5 8 12.5C5.4 12.5 3 11.2 1.5 8Z" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.2" />
      {off && <line x1="2.5" y1="13.5" x2="13.5" y2="2.5" stroke="currentColor" strokeWidth="1.2" />}
    </svg>
  )
}

export function MicIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="5.6" y="1.8" width="4.8" height="7.6" rx="2.4" stroke="currentColor" strokeWidth="1.2" />
      <path d="M3.2 7.6C3.2 10.3 5.3 12.2 8 12.2C10.7 12.2 12.8 10.3 12.8 7.6" stroke="currentColor" strokeWidth="1.2" />
      <line x1="8" y1="12.2" x2="8" y2="14.5" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function VolumeIcon({ muted = false, className = 'w-4 h-4', ...props }: IconProps & { muted?: boolean }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M2.5 6H5.2L8.8 3V13L5.2 10H2.5V6Z" stroke="currentColor" strokeWidth="1.2" />
      {muted ? (
        <path d="M11 6L14 10M14 6L11 10" stroke="currentColor" strokeWidth="1.2" />
      ) : (
        <>
          <path d="M11.2 5.6C12.2 6.6 12.2 9.4 11.2 10.4" stroke="currentColor" strokeWidth="1.2" />
          <path d="M13 3.9C14.7 5.8 14.7 10.2 13 12.1" stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
    </svg>
  )
}

export function PlayIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <polygon points="4.5,3 13,8 4.5,13" stroke="currentColor" strokeWidth="1.2" fill="none" />
    </svg>
  )
}

export function PauseIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <line x1="5.5" y1="3.5" x2="5.5" y2="12.5" stroke="currentColor" strokeWidth="1.4" />
      <line x1="10.5" y1="3.5" x2="10.5" y2="12.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

export function StopIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <rect x="4" y="4" width="8" height="8" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function SendIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M2 13L14 8L2 3L4.5 8L2 13Z" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}

export function ChatIcon({ className = 'w-4 h-4', ...props }: IconProps) {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className={className} {...props}>
      <path d="M2.5 3H13.5V10.5H7.2L3.8 13.5V10.5H2.5V3Z" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  )
}
