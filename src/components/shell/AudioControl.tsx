import { useEffect, useState } from 'react'
import { DOMAIN_MAP } from '../../data/domains'
import { audioEngine } from '../../lib/audioEngine'
import { useAtlasStore } from '../../store/useAtlasStore'
import { cn } from '../../lib/cn'
import { VolumeIcon } from '../primitives/Icons'
import { NeuralPopover } from '../primitives/NeuralDropdown'

/**
 * Header sound control using the ATLAS ZERO neural popover system.
 * Audio never autoplays and initializes strictly after user click.
 */
export function AudioControl() {
  const [open, setOpen] = useState(false)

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

  const regionLabel = activeDomain === 'all' ? 'Full brain' : DOMAIN_MAP[activeDomain].regionName
  const regionAccent = activeDomain === 'all' ? '#EBA687' : DOMAIN_MAP[activeDomain].accentLight

  return (
    <NeuralPopover
      open={open}
      onClose={() => setOpen(false)}
      title="Soundscape"
      subtitle={regionLabel}
      widthClass="w-[292px]"
      trigger={
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="dialog"
          aria-label="Audio settings"
          className={cn(
            'inline-flex min-h-[40px] min-w-[36px] items-center justify-center px-1 cursor-pointer transition-colors',
            enabled && !muted ? 'text-oxide-soft' : open ? 'text-stage-ink' : 'text-stage-muted hover:text-stage-ink',
          )}
        >
          <VolumeIcon muted={!enabled || muted} className="w-[16px] h-[16px]" />
        </button>
      }
    >
      <div className="flex flex-col gap-4 text-[12.5px]">
        <div className="flex items-center justify-between pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <span
              className="inline-block w-1.5 h-1.5 rotate-45"
              style={{ backgroundColor: enabled && !muted ? regionAccent : '#5B676E' }}
              aria-hidden="true"
            />
            <span className="font-mono text-[11px] text-stage-muted">
              {!enabled ? 'standby' : muted ? 'muted' : 'active'}
            </span>
          </div>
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
            className={cn(
              'px-2.5 py-1 border font-display text-[11.5px] cursor-pointer transition-colors',
              enabled && !muted
                ? 'border-oxide-soft text-oxide-soft hover:bg-oxide hover:text-[#070B0E]'
                : 'border-white/22 text-stage-ink hover:border-oxide-soft hover:text-oxide-soft',
            )}
          >
            {!enabled ? 'Turn on' : muted ? 'Unmute' : 'Mute'}
          </button>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between font-display text-stage-ink/90">
            <span>Master output</span>
            <span className="font-mono tabular-nums text-[11px] text-stage-muted">{Math.round(master * 100)}%</span>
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

        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between font-display text-stage-ink/90">
            <span>Neural ambience</span>
            <span className="font-mono tabular-nums text-[11px] text-stage-muted">{Math.round(ambience * 100)}%</span>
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

        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between font-display text-stage-ink/90">
            <span>Voice narration</span>
            <span className="font-mono tabular-nums text-[11px] text-stage-muted">{Math.round(voice * 100)}%</span>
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

        <p className="text-[11px] leading-[1.48] text-stage-muted pt-2.5 border-t border-white/10">
          Off by default. Starts only when turned on and tunes its harmonic tone to each brain region.
        </p>
      </div>
    </NeuralPopover>
  )
}
