import { useEffect, useRef, useState } from 'react'
import { audioEngine } from '../../lib/audioEngine'
import { useAtlasStore } from '../../store/useAtlasStore'
import { cn } from '../../lib/cn'
import { VolumeIcon } from '../primitives/Icons'

/**
 * Header sound control popover. Audio never autoplays and initializes strictly on user click.
 */
export function AudioControl() {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)

  const enabled = useAtlasStore((s) => s.audioEnabled)
  const muted = useAtlasStore((s) => s.audioMuted)
  const master = useAtlasStore((s) => s.audioMasterVolume)
  const ambience = useAtlasStore((s) => s.audioAmbienceVolume)
  const voice = useAtlasStore((s) => s.audioVoiceVolume)
  const activeDomain = useAtlasStore((s) => s.activeDomain)

  const setEnabled = useAtlasStore((s) => s.setAudioEnabled)
  const setMuted = useAtlasStore((s) => s.setAudioMuted)
  const setMaster = useAtlasStore((s) => s.setAudioMasterVolume)
  const setAmbience = useAtlasStore((s) => s.setAudioAmbienceVolume)
  const setVoice = useAtlasStore((s) => s.setAudioVoiceVolume)

  useEffect(() => {
    audioEngine.sync({ enabled, muted, masterVolume: master, ambienceVolume: ambience })
  }, [enabled, muted, master, ambience])

  useEffect(() => {
    if (enabled) audioEngine.setRegionTone(activeDomain)
  }, [enabled, activeDomain])

  useEffect(() => {
    if (!open) return
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onOutside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label="Audio settings"
        className={cn(
          'inline-flex min-h-[40px] items-center justify-center px-1 cursor-pointer transition-colors',
          enabled && !muted ? 'text-oxide' : 'text-slate hover:text-ink',
        )}
      >
        <VolumeIcon muted={!enabled || muted} className="w-[16px] h-[16px]" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Audio mixer"
          className="absolute right-0 top-[48px] w-[264px] bg-paper border border-hairline p-4 flex flex-col gap-3.5 text-[12.5px] z-50"
        >
          <div className="flex items-center justify-between border-b border-hairline pb-2.5">
            <span className="font-display font-medium text-ink">Soundscape</span>
            <button
              type="button"
              onClick={() => {
                if (!enabled) {
                  setEnabled(true)
                  setMuted(false)
                } else {
                  setMuted(!muted)
                }
              }}
              className="font-display text-[12px] text-oxide underline underline-offset-4 cursor-pointer"
            >
              {!enabled ? 'Turn on' : muted ? 'Unmute' : 'Mute'}
            </button>
          </div>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between font-display text-slate">
              <span>Master</span>
              <span className="tabular-nums text-ash">{Math.round(master * 100)}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={master}
              onChange={(e) => setMaster(Number(e.target.value))}
              className="w-full accent-oxide cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between font-display text-slate">
              <span>Neural ambience</span>
              <span className="tabular-nums text-ash">{Math.round(ambience * 100)}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={ambience}
              onChange={(e) => setAmbience(Number(e.target.value))}
              className="w-full accent-oxide cursor-pointer"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="flex justify-between font-display text-slate">
              <span>Voice narration</span>
              <span className="tabular-nums text-ash">{Math.round(voice * 100)}%</span>
            </span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={voice}
              onChange={(e) => setVoice(Number(e.target.value))}
              className="w-full accent-oxide cursor-pointer"
            />
          </label>

          <p className="text-[11px] leading-[1.45] text-ash pt-1 border-t border-hairline/70">
            Off by default. Starts only when turned on and tunes subtly to each brain region.
          </p>
        </div>
      )}
    </div>
  )
}
