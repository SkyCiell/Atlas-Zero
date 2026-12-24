import type { DomainId } from '../data/types'

/**
 * Optional procedural Web Audio engine for ATLAS ZERO.
 * Strictly initializes only after an explicit user gesture (never autoplays).
 */
class AtlasAudioEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private ambienceGain: GainNode | null = null
  private droneA: OscillatorNode | null = null
  private droneB: OscillatorNode | null = null
  private filter: BiquadFilterNode | null = null
  private enabled = false
  private muted = false
  private masterVolume = 0.72
  private ambienceVolume = 0.35

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
      if (!Ctx) return null
      this.ctx = new Ctx()

      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = 0
      this.masterGain.connect(this.ctx.destination)

      this.ambienceGain = this.ctx.createGain()
      this.ambienceGain.gain.value = 0
      this.ambienceGain.connect(this.masterGain)

      // Subtle pink-noise museum room air
      const len = this.ctx.sampleRate * 3
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate)
      const data = buffer.getChannelData(0)
      let b0 = 0
      let b1 = 0
      let b2 = 0
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1
        b0 = 0.997 * b0 + white * 0.029
        b1 = 0.985 * b1 + white * 0.032
        b2 = 0.95 * b2 + white * 0.048
        data[i] = (b0 + b1 + b2 + white * 0.012) * 0.14
      }
      const noise = this.ctx.createBufferSource()
      noise.buffer = buffer
      noise.loop = true

      this.filter = this.ctx.createBiquadFilter()
      this.filter.type = 'lowpass'
      this.filter.frequency.value = 420
      this.filter.Q.value = 0.7

      noise.connect(this.filter)
      this.filter.connect(this.ambienceGain)
      noise.start()

      // Very quiet architectural harmonic bed
      const droneGain = this.ctx.createGain()
      droneGain.gain.value = 0.045
      droneGain.connect(this.ambienceGain)

      this.droneA = this.ctx.createOscillator()
      this.droneA.type = 'sine'
      this.droneA.frequency.value = 110
      this.droneA.connect(droneGain)
      this.droneA.start()

      this.droneB = this.ctx.createOscillator()
      this.droneB.type = 'sine'
      this.droneB.frequency.value = 165
      this.droneB.connect(droneGain)
      this.droneB.start()
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume()
    }
    return this.ctx
  }

  public sync(opts: { enabled: boolean; muted: boolean; masterVolume: number; ambienceVolume: number }): void {
    this.enabled = opts.enabled
    this.muted = opts.muted
    this.masterVolume = opts.masterVolume
    this.ambienceVolume = opts.ambienceVolume

    if (!opts.enabled) {
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime
        this.masterGain.gain.cancelScheduledValues(now)
        this.masterGain.gain.setTargetAtTime(0, now, 0.08)
      }
      return
    }

    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain || !this.ambienceGain) return
    const now = ctx.currentTime
    const targetMaster = opts.muted ? 0 : opts.masterVolume
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setTargetAtTime(targetMaster, now, 0.12)
    this.ambienceGain.gain.cancelScheduledValues(now)
    this.ambienceGain.gain.setTargetAtTime(opts.ambienceVolume * 0.42, now, 0.2)
  }

  public setRegionTone(domain: DomainId | 'all'): void {
    if (!this.ctx || !this.droneA || !this.droneB || !this.filter) return
    const now = this.ctx.currentTime
    const presets: Record<DomainId | 'all', [number, number, number]> = {
      technology: [98, 147, 480],
      science: [130.8, 196, 560],
      psychology: [87.3, 130.8, 340],
      mathematics: [146.8, 220.0, 520],
      philosophy: [103.8, 155.6, 390],
      art: [123.5, 185.0, 450],
      history: [82.4, 123.5, 310],
      all: [110, 165, 420],
    }
    const [a, b, cutoff] = presets[domain]
    this.droneA.frequency.setTargetAtTime(a, now, 0.4)
    this.droneB.frequency.setTargetAtTime(b, now, 0.4)
    this.filter.frequency.setTargetAtTime(cutoff, now, 0.4)
  }

  public setRoomTone(domain: DomainId | 'all'): void {
    this.setRegionTone(domain)
  }

  private playTone(freq: number, dur: number, gainPeak: number): void {
    if (!this.enabled || this.muted || this.masterVolume <= 0.01) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)
    env.gain.setValueAtTime(0.0001, now)
    env.gain.exponentialRampToValueAtTime(Math.max(0.001, gainPeak), now + 0.015)
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  public playSelectCue(): void {
    this.playTone(392, 0.14, 0.045)
  }

  public playNavigateCue(): void {
    this.playTone(293.66, 0.22, 0.04)
    window.setTimeout(() => this.playTone(440, 0.28, 0.032), 70)
  }

  public playMicCue(active: boolean): void {
    this.playTone(active ? 523.25 : 349.23, 0.14, 0.038)
  }

  public getStatus(): { enabled: boolean; muted: boolean; ambienceVolume: number; masterVolume: number } {
    return {
      enabled: this.enabled,
      muted: this.muted,
      ambienceVolume: this.ambienceVolume,
      masterVolume: this.masterVolume,
    }
  }
}

export const audioEngine = new AtlasAudioEngine()
