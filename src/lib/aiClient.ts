import { retrieveKnowledge } from '../data/knowledgeEngine'
import type { AiContextInput, CitationItem, NavigationDirective } from '../data/knowledgeEngine'
import type { DomainId } from '../data/types'

export type AiResponseMode = 'llm' | 'unconfigured' | 'provider-error' | 'offline'

export type AiProvider = 'gemini' | 'openrouter' | 'bazaarlink' | 'openai' | 'none'

export interface AiStatusResponse {
  reachable: boolean
  configured: boolean
  provider: AiProvider
  model: string | null
  databaseConfigured: boolean
  message: string
}

export interface AiMessageResponse {
  mode: AiResponseMode
  provider: AiProvider
  model: string | null
  reply: string
  navigation: NavigationDirective | null
  recommendedSlugs: string[]
  recommendedDomain: DomainId | null
  citations: CitationItem[]
  contextSummary: string
  notice?: string
}

export interface AiChatTurn {
  role: 'user' | 'assistant'
  content: string
}

export async function fetchAiStatus(): Promise<AiStatusResponse> {
  try {
    const res = await fetch('/api/ai/status', { signal: AbortSignal.timeout(4000) })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = (await res.json()) as {
      configured?: boolean
      provider?: AiProvider
      model?: string | null
      databaseConfigured?: boolean
      message?: string
    }
    return {
      reachable: true,
      configured: Boolean(data.configured),
      provider: data.provider ?? 'none',
      model: data.model ?? null,
      databaseConfigured: Boolean(data.databaseConfigured),
      message: data.message ?? '',
    }
  } catch {
    return {
      reachable: false,
      configured: false,
      provider: 'none',
      model: null,
      databaseConfigured: false,
      message: 'API server offline. Start it with npm run server to enable live LLM queries.',
    }
  }
}

export async function sendAtlasAiQuery(
  message: string,
  history: AiChatTurn[],
  context: AiContextInput,
): Promise<AiMessageResponse> {
  try {
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history, context }),
      signal: AbortSignal.timeout(35000),
    })

    const data = (await res.json()) as {
      mode?: AiResponseMode
      provider?: AiProvider
      model?: string | null
      reply?: string
      error?: string
      navigation?: NavigationDirective | null
      recommendedSlugs?: string[]
      recommendedDomain?: DomainId | null
      citations?: CitationItem[]
      contextSummary?: string
      corpusLookup?: {
        reply: string
        navigation: NavigationDirective | null
        recommendedSlugs: string[]
        recommendedDomain: DomainId | null
        citations: CitationItem[]
        contextSummary: string
      }
    }

    if (res.ok && data.mode === 'llm' && data.reply) {
      return {
        mode: 'llm',
        provider: data.provider ?? 'none',
        model: data.model ?? null,
        reply: data.reply,
        navigation: data.navigation ?? null,
        recommendedSlugs: data.recommendedSlugs ?? [],
        recommendedDomain: data.recommendedDomain ?? null,
        citations: data.citations ?? [],
        contextSummary: data.contextSummary ?? '',
      }
    }

    if (data.corpusLookup) {
      return {
        mode: data.mode === 'provider-error' ? 'provider-error' : 'unconfigured',
        provider: data.provider ?? 'none',
        model: data.model ?? null,
        reply: data.corpusLookup.reply,
        navigation: data.corpusLookup.navigation,
        recommendedSlugs: data.corpusLookup.recommendedSlugs,
        recommendedDomain: data.corpusLookup.recommendedDomain,
        citations: data.corpusLookup.citations,
        contextSummary: data.corpusLookup.contextSummary,
        notice:
          data.error ||
          'No live LLM key is configured on the server. Showing grounded lookup from ATLAS ZERO entries instead.',
      }
    }

    throw new Error(data.error || `HTTP ${res.status}`)
  } catch {
    // Honest client-side corpus lookup when Express API server isn't running
    const local = retrieveKnowledge(message, context)
    return {
      mode: 'offline',
      provider: 'none',
      model: null,
      reply: local.lookupSummary,
      navigation: local.navigation,
      recommendedSlugs: local.topics.map((t) => t.slug),
      recommendedDomain:
        local.navigation?.domain && local.navigation.domain !== 'all' ? local.navigation.domain : null,
      citations: local.citations,
      contextSummary: local.contextSummary,
      notice:
        'API server is offline. Showing direct lookup from the curated ATLAS ZERO catalog (not an LLM response). Run npm run server and set OPENROUTER_API_KEY, GEMINI_API_KEY, BAZAARLINK_API_KEY, or OPENAI_API_KEY in .env for live AI answers.',
    }
  }
}
