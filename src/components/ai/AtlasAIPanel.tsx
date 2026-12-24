import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { DOMAIN_MAP } from '../../data/domains'
import { getTopicBySlug } from '../../data/topics'
import type { CitationItem, NavigationDirective } from '../../data/knowledgeEngine'
import { fetchAiStatus, sendAtlasAiQuery } from '../../lib/aiClient'
import type { AiResponseMode, AiStatusResponse } from '../../lib/aiClient'
import { audioEngine } from '../../lib/audioEngine'
import {
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  listSpeechVoices,
  pauseSpeech,
  resumeSpeech,
  speakText,
  startVoiceRecognition,
  stopSpeech,
} from '../../lib/voice'
import { useAtlasStore } from '../../store/useAtlasStore'
import { cn } from '../../lib/cn'
import { CloseIcon, MicIcon, PauseIcon, PlayIcon, SendIcon, StopIcon } from '../primitives/Icons'
import { NeuralSelect } from '../primitives/NeuralDropdown'

interface ChatItem {
  id: string
  role: 'user' | 'assistant'
  content: string
  mode?: AiResponseMode
  navigation?: NavigationDirective | null
  recommendedSlugs?: string[]
  citations?: CitationItem[]
  notice?: string
}

export function AtlasAIPanel() {
  const location = useLocation()
  const navigate = useNavigate()
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const recognitionRef = useRef<{ stop: () => void; abort: () => void } | null>(null)

  const isOpen = useAtlasStore((s) => s.isAiOpen)
  const closeAi = useAtlasStore((s) => s.closeAi)
  const toggleAi = useAtlasStore((s) => s.toggleAi)
  const draftPrompt = useAtlasStore((s) => s.aiDraftPrompt)
  const clearDraftPrompt = useAtlasStore((s) => s.clearAiDraftPrompt)

  const selectedSlug = useAtlasStore((s) => s.selectedSlug)
  const activeDomain = useAtlasStore((s) => s.activeDomain)
  const explorationMode = useAtlasStore((s) => s.explorationMode)
  const setStoreMode = useAtlasStore((s) => s.setExplorationMode)
  const setStoreSlug = useAtlasStore((s) => s.setSelectedSlug)
  const setStoreDomain = useAtlasStore((s) => s.setActiveDomain)
  const setViewPreset = useAtlasStore((s) => s.setViewPreset)
  const setAiHighlights = useAtlasStore((s) => s.setAiHighlights)
  const clearAiHighlights = useAtlasStore((s) => s.clearAiHighlights)

  const audioMasterVolume = useAtlasStore((s) => s.audioMasterVolume)
  const audioVoiceVolume = useAtlasStore((s) => s.audioVoiceVolume)
  const audioMuted = useAtlasStore((s) => s.audioMuted)
  const audioVoiceName = useAtlasStore((s) => s.audioVoiceName)
  const setAudioVoiceVolume = useAtlasStore((s) => s.setAudioVoiceVolume)
  const setAudioVoiceName = useAtlasStore((s) => s.setAudioVoiceName)

  const [messages, setMessages] = useState<ChatItem[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState<AiStatusResponse | null>(null)
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [voiceError, setVoiceError] = useState('')
  const [autoSpeak, setAutoSpeak] = useState(false)
  const [speakingId, setSpeakingId] = useState<string | null>(null)
  const [speechPaused, setSpeechPaused] = useState(false)

  const sttSupported = isSpeechRecognitionSupported()
  const ttsSupported = isSpeechSynthesisSupported()
  const currentTopic = selectedSlug ? getTopicBySlug(selectedSlug) ?? null : null

  // Keyboard shortcut Ctrl/Cmd+J to toggle Atlas AI
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'j') {
        e.preventDefault()
        toggleAi()
      } else if (e.key === 'Escape' && isOpen) {
        e.preventDefault()
        closeAi()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, toggleAi, closeAi])

  // Check backend status and load speech voices when opened
  useEffect(() => {
    if (!isOpen) return
    void fetchAiStatus().then(setStatus)
    if (ttsSupported) {
      const refresh = () => setVoices(listSpeechVoices().slice(0, 18))
      refresh()
      window.speechSynthesis.addEventListener('voiceschanged', refresh)
      return () => window.speechSynthesis.removeEventListener('voiceschanged', refresh)
    }
  }, [isOpen, ttsSupported])

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      window.setTimeout(() => inputRef.current?.focus(), 40)
    }
  }, [isOpen])

  const effectiveInput = draftPrompt ?? input

  // Scroll to bottom on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  // Cleanup recognition and speech on unmount
  useEffect(() => () => {
    recognitionRef.current?.abort()
    stopSpeech()
  }, [])

  const effectiveVoiceVolume = audioMuted ? 0 : audioMasterVolume * audioVoiceVolume

  const executeNavigation = (nav: NavigationDirective) => {
    audioEngine.playNavigateCue()
    if (nav.mode) setStoreMode(nav.mode)
    if (nav.domain !== undefined) {
      setStoreDomain(nav.domain)
      if (nav.type === 'overview') setViewPreset('overview')
      else if (nav.type === 'domain' && nav.domain !== 'all') setViewPreset(nav.domain)
    }
    if (nav.slug) {
      setStoreSlug(nav.slug)
      setViewPreset('focus')
    }
    navigate(nav.target)
  }

  const playMessageSpeech = (item: ChatItem) => {
    if (!ttsSupported) return
    if (speakingId === item.id) {
      if (speechPaused) {
        resumeSpeech()
        setSpeechPaused(false)
      } else {
        pauseSpeech()
        setSpeechPaused(true)
      }
      return
    }
    setSpeakingId(item.id)
    setSpeechPaused(false)
    speakText(item.content, {
      volume: effectiveVoiceVolume,
      voiceName: audioVoiceName,
      onEnd: () => {
        setSpeakingId(null)
        setSpeechPaused(false)
      },
      onError: () => {
        setSpeakingId(null)
        setSpeechPaused(false)
      },
    })
  }

  const haltSpeech = () => {
    stopSpeech()
    setSpeakingId(null)
    setSpeechPaused(false)
  }

  const submitQuery = async (rawText: string, fromVoice = false) => {
    const query = rawText.trim()
    if (!query || loading) return

    setVoiceError('')
    setInput('')
    clearDraftPrompt()
    setInterim('')

    const userMsg: ChatItem = { id: `u-${Date.now()}`, role: 'user', content: query }
    const historyTurns = messages.slice(-8).map((m) => ({ role: m.role, content: m.content }))
    setMessages((prev) => [...prev, userMsg])
    setLoading(true)

    const result = await sendAtlasAiQuery(query, historyTurns, {
      route: `${location.pathname}${location.search}`,
      mode: explorationMode,
      activeDomain,
      selectedSlug,
    })

    const assistantMsg: ChatItem = {
      id: `a-${Date.now()}`,
      role: 'assistant',
      content: result.reply,
      mode: result.mode,
      navigation: result.navigation,
      recommendedSlugs: result.recommendedSlugs,
      citations: result.citations,
      notice: result.notice,
    }

    setMessages((prev) => [...prev, assistantMsg])
    setLoading(false)

    // Spatial AI highlight sync across 3D scene and 2D D3 map
    setAiHighlights(result.recommendedSlugs, result.recommendedDomain)

    // Execute explicit navigation requests automatically when asked clearly
    if (result.navigation && (fromVoice || /\b(take me|go to|open|show me|fly to|switch to|head to|visit)\b/i.test(query))) {
      executeNavigation(result.navigation)
    }

    if ((autoSpeak || fromVoice) && ttsSupported && !audioMuted) {
      setSpeakingId(assistantMsg.id)
      setSpeechPaused(false)
      speakText(assistantMsg.content, {
        volume: effectiveVoiceVolume,
        voiceName: audioVoiceName,
        onEnd: () => {
          setSpeakingId(null)
          setSpeechPaused(false)
        },
        onError: () => {
          setSpeakingId(null)
          setSpeechPaused(false)
        },
      })
    }
  }

  const handleToggleMic = () => {
    setVoiceError('')
    if (listening) {
      recognitionRef.current?.stop()
      setListening(false)
      audioEngine.playMicCue(false)
      return
    }
    if (!sttSupported) {
      setVoiceError('Microphone speech recognition is not supported in this browser. Type your question below.')
      return
    }
    haltSpeech()
    setListening(true)
    setInterim('')
    audioEngine.playMicCue(true)
    let latestFinal = ''
    recognitionRef.current = startVoiceRecognition({
      onInterim: (text) => setInterim(text),
      onFinal: (text) => {
        latestFinal = text
        setInput(text)
      },
      onError: (err) => {
        setVoiceError(err)
        setListening(false)
      },
      onEnd: () => {
        setListening(false)
        setInterim('')
        audioEngine.playMicCue(false)
        if (latestFinal.trim()) {
          void submitQuery(latestFinal, true)
        }
      },
    })
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void submitQuery(effectiveInput, false)
  }

  if (!isOpen) return null

  const starterPrompts = currentTopic
    ? [
        `Explain ${currentTopic.title} step by step`,
        `What connects to ${currentTopic.title}?`,
        'Take me to philosophy',
      ]
    : [
        'What is artificial intelligence?',
        'How is machine learning related to information theory?',
        'Take me to the science region',
      ]

  const providerLabel =
    status?.provider === 'gemini'
      ? 'Gemini'
      : status?.provider === 'openrouter'
        ? 'OpenRouter'
        : status?.provider === 'bazaarlink'
          ? 'BazaarLink'
          : 'OpenAI'

  const statusText = !status
    ? 'Checking server status'
    : status.configured
      ? `Connected to ${providerLabel} (${status.model})`
      : status.reachable
        ? 'No server key configured (catalog lookup active)'
        : 'Server offline (local catalog lookup active)'

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label="Atlas AI knowledge companion"
      className="fixed top-[56px] right-0 bottom-0 z-50 w-full sm:w-[420px] bg-paper border-l border-white/14 flex flex-col text-ink"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/12 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-serif text-[28px] leading-none text-ink">Atlas AI</h2>
          <p className="font-display text-[12px] text-ash mt-1 truncate" title={statusText}>
            {statusText}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                haltSpeech()
                setMessages([])
                clearAiHighlights()
              }}
              className="font-display text-[12px] text-ash hover:text-ink cursor-pointer px-1.5 py-1"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={closeAi}
            aria-label="Close Atlas AI"
            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center text-ash hover:text-ink cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Live Spatial Context & Voice Controls Bar */}
      <div className="px-6 py-2.5 border-b border-hairline/70 flex items-center justify-between gap-3 bg-gallery/60">
        <p className="font-display text-[12px] text-slate truncate">
          {currentTopic
            ? `${currentTopic.title} (${DOMAIN_MAP[currentTopic.domain].label})`
            : activeDomain !== 'all'
              ? `${DOMAIN_MAP[activeDomain].label}`
              : 'All subjects'}
        </p>
        {ttsSupported && (
          <button
            type="button"
            aria-expanded={voiceSettingsOpen}
            onClick={() => setVoiceSettingsOpen((v) => !v)}
            className="font-display text-[12px] text-slate hover:text-oxide cursor-pointer shrink-0"
          >
            {voiceSettingsOpen ? 'Hide voice' : 'Voice settings'}
          </button>
        )}
      </div>

      {voiceSettingsOpen && ttsSupported && (
        <div
          data-state="open"
          className="neural-menu px-6 py-4 border-b border-white/12 bg-[#090F13] flex flex-col gap-3.5 text-[12.5px] origin-top"
        >
          <NeuralSelect
            label="Voice synthesizer"
            value={audioVoiceName ?? ''}
            onChange={(nextVal) => setAudioVoiceName(nextVal || null)}
            options={[
              { value: '', label: 'Browser default', meta: 'auto', accent: '#EBA687' },
              ...voices.map((v) => ({
                value: v.name,
                label: v.name.replace(/^Microsoft\s+/i, '').replace(/\s+Online.*$/i, ''),
                meta: v.lang,
                description: v.localService ? 'Local voice engine' : 'Cloud voice engine',
                accent: v.localService ? '#5AB8A4' : '#7EB2C4',
              })),
            ]}
          />
          <label className="flex items-center justify-between gap-3 pt-1">
            <span className="font-display text-stage-ink/85">Narration volume</span>
            <div className="flex items-center gap-2.5">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioVoiceVolume}
                onChange={(e) => setAudioVoiceVolume(Number(e.target.value))}
                className="w-28 accent-oxide cursor-pointer"
              />
              <span className="font-mono text-[10.5px] tabular-nums text-stage-muted w-8 text-right">
                {Math.round(audioVoiceVolume * 100)}%
              </span>
            </div>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer pt-1 border-t border-white/8">
            <input
              type="checkbox"
              checked={autoSpeak}
              onChange={(e) => setAutoSpeak(e.target.checked)}
              className="accent-oxide"
            />
            <span className="font-display text-stage-muted hover:text-stage-ink transition-colors">
              Read replies aloud automatically
            </span>
          </label>
        </div>
      )}

      {/* Message Feed */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
        {messages.length === 0 ? (
          <div className="flex flex-col gap-5 py-2">
            <p className="text-[14.5px] leading-[1.65] text-slate">
              Ask about any topic in the brain universe, trace how concepts connect across lobes, or
              say where you want to navigate.
            </p>
            <div className="flex flex-col gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void submitQuery(prompt, false)}
                  className="text-left py-2.5 border-b border-hairline font-display text-[13.5px] text-ink hover:text-oxide transition-colors cursor-pointer"
                >
                  {prompt}
                </button>
              ))}
            </div>
            {!status?.configured && (
              <p className="text-[12px] leading-[1.55] text-ash pt-2">
                {status?.reachable
                  ? 'No LLM key is set on the Express server. Replies currently show direct lookup from curated ATLAS ZERO entries and still drive 3D/2D navigation.'
                  : 'Run npm run server and add OPENROUTER_API_KEY, GEMINI_API_KEY, BAZAARLINK_API_KEY, or OPENAI_API_KEY to .env for live AI answers. Direct catalog lookup works right now.'}
              </p>
            )}
          </div>
        ) : (
          messages.map((item) => (
            <article
              key={item.id}
              className={cn(
                'flex flex-col gap-2',
                item.role === 'user' ? 'self-end max-w-[85%] bg-linen px-4 py-2.5' : 'w-full border-b border-hairline/70 pb-5',
              )}
            >
              {item.role === 'assistant' && (
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-[11.5px] font-medium text-oxide">
                    {item.mode === 'llm' ? 'Atlas AI' : 'Catalog lookup'}
                  </span>
                  {ttsSupported && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => playMessageSpeech(item)}
                        aria-label={speakingId === item.id && !speechPaused ? 'Pause voice playback' : 'Play voice playback'}
                        className="inline-flex h-7 w-7 items-center justify-center text-ash hover:text-ink cursor-pointer"
                      >
                        {speakingId === item.id && !speechPaused ? <PauseIcon className="w-3.5 h-3.5" /> : <PlayIcon className="w-3.5 h-3.5" />}
                      </button>
                      {speakingId === item.id && (
                        <button
                          type="button"
                          onClick={haltSpeech}
                          aria-label="Stop voice playback"
                          className="inline-flex h-7 w-7 items-center justify-center text-ash hover:text-oxide cursor-pointer"
                        >
                          <StopIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              <p className={cn('whitespace-pre-line leading-[1.62]', item.role === 'user' ? 'text-[14px] text-ink' : 'text-[14px] text-slate')}>
                {item.content}
              </p>

              {item.notice && (
                <p className="text-[11.5px] leading-[1.5] text-ash border-l-2 border-hairline-strong pl-2.5 mt-1">
                  {item.notice}
                </p>
              )}

              {item.navigation && (
                <button
                  type="button"
                  onClick={() => executeNavigation(item.navigation!)}
                  className="self-start mt-1 font-display text-[12.5px] font-medium text-ink underline underline-offset-4 decoration-oxide hover:text-oxide cursor-pointer"
                >
                  {item.navigation.label}
                </button>
              )}

              {item.recommendedSlugs && item.recommendedSlugs.length > 0 && (
                <div className="flex flex-wrap gap-x-4 gap-y-1.5 pt-1">
                  {item.recommendedSlugs.map((slug) => {
                    const topic = getTopicBySlug(slug)
                    if (!topic) return null
                    return (
                      <button
                        key={slug}
                        type="button"
                        onClick={() => {
                          audioEngine.playSelectCue()
                          setStoreSlug(slug)
                          setStoreDomain(topic.domain)
                          setViewPreset('focus')
                          navigate(`/universe?mode=${explorationMode}&topic=${slug}&domain=${topic.domain}`)
                        }}
                        className="font-display text-[12px] text-ink hover:text-oxide border-b border-hairline-strong hover:border-oxide pb-0.5 cursor-pointer"
                      >
                        {topic.title}
                      </button>
                    )
                  })}
                </div>
              )}

              {item.citations && item.citations.length > 0 && (
                <details className="group mt-1 border-t border-white/10 pt-2">
                  <summary className="list-none flex items-center justify-between gap-2 font-display text-[11.5px] text-stage-muted hover:text-stage-ink cursor-pointer select-none">
                    <span className="flex items-center gap-2">
                      <span className="inline-block w-1.5 h-1.5 rotate-45 bg-oxide-soft/70 group-open:bg-oxide-soft transition-colors" aria-hidden="true" />
                      <span>Sources ({item.citations.length})</span>
                    </span>
                    <span className="font-mono text-[10px] text-stage-muted/80 group-open:rotate-180 transition-transform duration-200">
                      v
                    </span>
                  </summary>
                  <ul className="mt-2.5 ml-0.5 pl-3.5 border-l border-oxide/40 flex flex-col gap-2 text-[11.5px] text-stage-muted leading-[1.5]">
                    {item.citations.map((c, idx) => (
                      <li key={`${c.topicSlug}-${idx}`}>
                        <span className="text-stage-ink/90">{c.authors}</span> ({c.year}). <em className="italic">{c.title}</em>.
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </article>
          ))
        )}

        {loading && (
          <p className="font-display text-[13px] text-ash">
            Searching entries and preparing answer...
          </p>
        )}
      </div>

      {/* Live voice activity strip (rendered strictly when actively listening or speaking) */}
      {(listening || speakingId) && (
        <div className="px-6 py-2 border-t border-hairline/70 bg-linen/45 flex items-center justify-between gap-3">
          <span className="font-display text-[12px] text-oxide">
            {listening ? (interim || 'Listening...') : speechPaused ? 'Speech paused' : 'Speaking response'}
          </span>
          <div className="flex items-end gap-0.5 h-3.5" aria-hidden="true">
            {[0.45, 0.9, 0.65, 1.0, 0.55].map((h, i) => (
              <span
                key={i}
                className={cn(
                  'w-[2px] bg-oxide',
                  !speechPaused && 'animate-pulse',
                )}
                style={{ height: `${Math.round(h * 14)}px`, animationDelay: `${i * 90}ms` }}
              />
            ))}
          </div>
        </div>
      )}

      {voiceError && (
        <p role="alert" className="px-6 py-2 text-[12px] text-danger bg-danger-bg border-t border-danger/20">
          {voiceError}
        </p>
      )}

      {/* Composer */}
      <form onSubmit={handleSubmit} className="px-5 py-4 border-t border-hairline bg-paper flex items-center gap-2">
        <button
          type="button"
          onClick={handleToggleMic}
          aria-pressed={listening}
          aria-label={listening ? 'Stop microphone' : 'Ask with voice'}
          title={sttSupported ? 'Voice input' : 'Speech recognition unavailable in this browser'}
          className={cn(
            'min-h-[40px] min-w-[40px] inline-flex items-center justify-center cursor-pointer transition-colors shrink-0 border-b',
            listening ? 'text-oxide border-oxide' : 'text-slate border-transparent hover:text-ink',
          )}
        >
          <MicIcon className="w-4 h-4" />
        </button>

        <input
          ref={inputRef}
          type="text"
          value={effectiveInput}
          onChange={(e) => {
            if (draftPrompt !== null) clearDraftPrompt()
            setInput(e.target.value)
          }}
          placeholder="Ask or say where to go..."
          aria-label="Ask Atlas AI"
          className="flex-1 min-h-[40px] bg-transparent border-0 border-b border-hairline-strong focus-visible:border-ink focus-visible:outline-none px-1 text-[14px] text-ink placeholder:text-ash/70"
        />

        <button
          type="submit"
          disabled={!effectiveInput.trim() || loading}
          aria-label="Send question"
          className="min-h-[40px] min-w-[40px] inline-flex items-center justify-center bg-oxide text-[#070B0E] disabled:opacity-35 hover:bg-oxide-hover transition-colors cursor-pointer shrink-0"
        >
          <SendIcon className="w-3.5 h-3.5" />
        </button>
      </form>
    </aside>
  )
}
