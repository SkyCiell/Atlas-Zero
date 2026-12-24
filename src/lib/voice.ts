/**
 * Browser-native SpeechRecognition (STT) and SpeechSynthesis (TTS) wrapper
 * with graceful fallback states when unsupported or permission is denied.
 */

interface SpeechRecognitionResultAlternativeLike {
  transcript: string
}

interface SpeechRecognitionResultLike {
  isFinal: boolean
  0: SpeechRecognitionResultAlternativeLike
}

interface SpeechRecognitionEventLike {
  resultIndex: number
  results: ArrayLike<SpeechRecognitionResultLike>
}

interface SpeechRecognitionErrorEventLike {
  error: string
}

interface SpeechRecognitionLike {
  continuous: boolean
  interimResults: boolean
  lang: string
  onresult: ((e: SpeechRecognitionEventLike) => void) | null
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null
  onend: (() => void) | null
  start: () => void
  stop: () => void
  abort: () => void
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike

function getRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor
    webkitSpeechRecognition?: SpeechRecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export function isSpeechRecognitionSupported(): boolean {
  return getRecognitionCtor() !== null
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

export function listSpeechVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) return []
  return window.speechSynthesis.getVoices()
}

export function startVoiceRecognition(handlers: {
  onInterim: (text: string) => void
  onFinal: (text: string) => void
  onError: (reason: string) => void
  onEnd: () => void
}): { stop: () => void; abort: () => void } | null {
  const Ctor = getRecognitionCtor()
  if (!Ctor) {
    handlers.onError('Voice input is not supported in this browser. Type your question instead.')
    return null
  }
  const rec = new Ctor()
  rec.continuous = false
  rec.interimResults = true
  rec.lang = 'en-US'

  let finalTranscript = ''

  rec.onresult = (e) => {
    let interim = ''
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const chunk = e.results[i][0]?.transcript ?? ''
      if (e.results[i].isFinal) {
        finalTranscript += `${chunk} `
      } else {
        interim += chunk
      }
    }
    if (interim.trim()) handlers.onInterim(interim.trim())
    if (finalTranscript.trim()) handlers.onFinal(finalTranscript.trim())
  }

  rec.onerror = (e) => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
      handlers.onError('Microphone access was blocked. Allow microphone permission or type below.')
    } else if (e.error === 'no-speech') {
      handlers.onError('No speech detected. Try again or type your question.')
    } else if (e.error !== 'aborted') {
      handlers.onError(`Voice recognition error (${e.error}).`)
    }
  }

  rec.onend = () => {
    handlers.onEnd()
  }

  try {
    rec.start()
  } catch {
    handlers.onError('Could not start the microphone. Type your question instead.')
    return null
  }

  return {
    stop: () => rec.stop(),
    abort: () => rec.abort(),
  }
}

export function speakText(
  text: string,
  opts: {
    volume: number
    voiceName: string | null
    rate?: number
    onStart?: () => void
    onEnd?: () => void
    onError?: () => void
  },
): boolean {
  if (!isSpeechSynthesisSupported()) return false
  window.speechSynthesis.cancel()

  const utterance = new SpeechSynthesisUtterance(text)
  utterance.volume = Math.max(0, Math.min(1, opts.volume))
  utterance.rate = opts.rate ?? 1.0
  utterance.pitch = 1.0

  if (opts.voiceName) {
    const match = window.speechSynthesis.getVoices().find((v) => v.name === opts.voiceName)
    if (match) utterance.voice = match
  }

  utterance.onstart = () => opts.onStart?.()
  utterance.onend = () => opts.onEnd?.()
  utterance.onerror = () => opts.onError?.()

  window.speechSynthesis.speak(utterance)
  return true
}

export function pauseSpeech(): void {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.pause()
}

export function resumeSpeech(): void {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.resume()
}

export function stopSpeech(): void {
  if (isSpeechSynthesisSupported()) window.speechSynthesis.cancel()
}
