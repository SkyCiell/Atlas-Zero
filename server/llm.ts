import type { AiContextInput, NavigationDirective, RetrievalResult } from '../src/data/knowledgeEngine.ts'
import type { DomainId } from '../src/data/types.ts'

const VALID_DOMAINS = new Set<string>(['technology', 'science', 'psychology', 'philosophy', 'mathematics', 'art', 'history'])

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

export type LlmProvider = 'gemini' | 'openrouter' | 'bazaarlink' | 'openai' | 'none'

export interface LlmOutcome {
  ok: boolean
  configured: boolean
  provider: LlmProvider
  model: string | null
  reply?: string
  recommendedSlugs?: string[]
  recommendedDomain?: DomainId | null
  navigation?: NavigationDirective | null
  error?: string
}

export function getProviderStatus(): {
  configured: boolean
  provider: LlmProvider
  model: string | null
} {
  if (process.env.GEMINI_API_KEY?.trim()) {
    return { configured: true, provider: 'gemini', model: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash' }
  }
  if (process.env.OPENROUTER_API_KEY?.trim()) {
    return {
      configured: true,
      provider: 'openrouter',
      model: process.env.OPENROUTER_MODEL?.trim() || 'openrouter/free',
    }
  }
  if (process.env.BAZAARLINK_API_KEY?.trim()) {
    return {
      configured: true,
      provider: 'bazaarlink',
      model: process.env.BAZAARLINK_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || 'qwen/qwen3.7-flash:free',
    }
  }
  if (process.env.OPENAI_API_KEY?.trim()) {
    return { configured: true, provider: 'openai', model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini' }
  }
  return { configured: false, provider: 'none', model: null }
}

function buildSystemPrompt(retrieval: RetrievalResult): string {
  return [
    'You are Atlas AI, the grounded knowledge guide inside ATLAS ZERO.',
    'Answer strictly using the ATLAS ZERO curated topics and references provided below.',
    'If a detail is not supported by the context, say clearly that it is outside the current curated entries rather than inventing facts.',
    'Do not use em dashes, hype words, or decorative jargon. Write clearly, concisely, and naturally.',
    'When explaining complex ideas, structure the explanation simply and offer clear next connections.',
    `CURRENT USER VIEW: ${retrieval.contextSummary}`,
    'Respond ONLY with a valid JSON object matching this shape:',
    '{"reply":"plain prose answer","recommendedSlugs":["optional-valid-slugs"],"recommendedDomain":null}',
    'Valid domain values: "technology", "science", "psychology", "philosophy", "mathematics", "art", "history", or null.',
    'CURATED ATLAS ZERO CONTEXT:',
    retrieval.promptContext,
  ].join('\n\n')
}

function safeParseJson(raw: string, validSlugs: Set<string>): {
  reply: string
  recommendedSlugs: string[]
  recommendedDomain: DomainId | null
} {
  const cleaned = raw.trim().replace(/^```json\s*/i, '').replace(/```\s*$/i, '')
  try {
    const parsed = JSON.parse(cleaned) as {
      reply?: unknown
      recommendedSlugs?: unknown
      recommendedDomain?: unknown
    }
    const reply = typeof parsed.reply === 'string' && parsed.reply.trim() ? parsed.reply.trim() : raw.trim()
    const recommendedSlugs = Array.isArray(parsed.recommendedSlugs)
      ? parsed.recommendedSlugs.filter((s): s is string => typeof s === 'string' && validSlugs.has(s)).slice(0, 4)
      : []
    const dom = typeof parsed.recommendedDomain === 'string' && VALID_DOMAINS.has(parsed.recommendedDomain)
      ? (parsed.recommendedDomain as DomainId)
      : null
    return { reply, recommendedSlugs, recommendedDomain: dom }
  } catch {
    // Handle truncated JSON from reasoning-heavy free models cleanly without leaking JSON syntax to users
    const startMatch = cleaned.match(/"reply"\s*:\s*"/)
    if (startMatch && startMatch.index !== undefined) {
      const rest = cleaned.slice(startMatch.index + startMatch[0].length)
      const endMatch = rest.search(/(?<!\\)"\s*[,}]/)
      const extracted = (endMatch >= 0 ? rest.slice(0, endMatch) : rest)
        .replace(/\\n/g, '\n')
        .replace(/\\"/g, '"')
        .replace(/\\\\/g, '\\')
        .trim()
      if (extracted) {
        return { reply: extracted, recommendedSlugs: [], recommendedDomain: null }
      }
    }
    return { reply: cleaned, recommendedSlugs: [], recommendedDomain: null }
  }
}

export async function generateGroundedAnswer(
  message: string,
  history: ChatTurn[],
  _context: AiContextInput,
  retrieval: RetrievalResult,
  validSlugs: Set<string>,
): Promise<LlmOutcome> {
  const status = getProviderStatus()
  if (!status.configured) {
    return { ok: false, configured: false, provider: 'none', model: null }
  }

  const systemPrompt = buildSystemPrompt(retrieval)
  const trimmedHistory = history.slice(-8)

  try {
    if (status.provider === 'gemini') {
      const apiKey = process.env.GEMINI_API_KEY!.trim()
      const model = status.model!
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
      const contents = [
        ...trimmedHistory.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        })),
        { role: 'user', parts: [{ text: message }] },
      ]

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: {
            temperature: 0.35,
            maxOutputTokens: 700,
            responseMimeType: 'application/json',
          },
        }),
        signal: AbortSignal.timeout(20000),
      })

      if (!res.ok) {
        return {
          ok: false,
          configured: true,
          provider: 'gemini',
          model,
          error: `Gemini API responded with HTTP ${res.status}.`,
        }
      }

      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>
      }
      const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
      if (!rawText) {
        return { ok: false, configured: true, provider: 'gemini', model, error: 'Gemini returned an empty response.' }
      }
      const parsed = safeParseJson(rawText, validSlugs)
      return {
        ok: true,
        configured: true,
        provider: 'gemini',
        model,
        reply: parsed.reply,
        recommendedSlugs: parsed.recommendedSlugs.length > 0 ? parsed.recommendedSlugs : retrieval.topics.map((t) => t.slug),
        recommendedDomain: parsed.recommendedDomain,
        navigation: retrieval.navigation,
      }
    }

    // OpenAI-compatible gateways (OpenRouter -> BazaarLink fallback -> OpenAI)
    interface CompatTarget {
      provider: Exclude<LlmProvider, 'gemini' | 'none'>
      label: string
      apiKey: string
      baseUrl: string
      model: string
      extraHeaders?: Record<string, string>
      jsonMode: boolean
    }
    const targets: CompatTarget[] = []
    if (process.env.OPENROUTER_API_KEY?.trim()) {
      targets.push({
        provider: 'openrouter',
        label: 'OpenRouter API',
        apiKey: process.env.OPENROUTER_API_KEY.trim(),
        baseUrl: (process.env.OPENROUTER_BASE_URL?.trim() || 'https://openrouter.ai/api/v1').replace(/\/+$/, ''),
        model: process.env.OPENROUTER_MODEL?.trim() || 'openrouter/free',
        extraHeaders: {
          'HTTP-Referer': 'http://127.0.0.1:5173',
          'X-Title': 'ATLAS ZERO',
        },
        jsonMode: false,
      })
    }
    if (process.env.BAZAARLINK_API_KEY?.trim()) {
      targets.push({
        provider: 'bazaarlink',
        label: 'BazaarLink API',
        apiKey: process.env.BAZAARLINK_API_KEY.trim(),
        baseUrl: (process.env.BAZAARLINK_BASE_URL?.trim() || 'https://api.bazaarlink.ai/v1').replace(/\/+$/, ''),
        model: process.env.BAZAARLINK_MODEL?.trim() || process.env.OPENAI_MODEL?.trim() || 'qwen/qwen3.7-flash:free',
        jsonMode: false,
      })
    }
    if (process.env.OPENAI_API_KEY?.trim()) {
      targets.push({
        provider: 'openai',
        label: 'OpenAI API',
        apiKey: process.env.OPENAI_API_KEY.trim(),
        baseUrl: (process.env.OPENAI_BASE_URL?.trim() || 'https://api.openai.com/v1').replace(/\/+$/, ''),
        model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
        jsonMode: true,
      })
    }

    let lastError: LlmOutcome = {
      ok: false,
      configured: true,
      provider: status.provider,
      model: status.model,
      error: 'No compatible AI provider responded.',
    }

    for (const target of targets) {
      const requestPayload: Record<string, unknown> = {
        model: target.model,
        temperature: 0.35,
        max_tokens: 1800,
        messages: [
          { role: 'system', content: systemPrompt },
          ...trimmedHistory.map((m) => ({ role: m.role, content: m.content })),
          { role: 'user', content: message },
        ],
      }
      if (target.jsonMode) {
        requestPayload.response_format = { type: 'json_object' }
      }

      try {
        const res = await fetch(`${target.baseUrl}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${target.apiKey}`,
            ...(target.extraHeaders ?? {}),
          },
          body: JSON.stringify(requestPayload),
          signal: AbortSignal.timeout(target.provider === 'openrouter' ? 12000 : 18000),
        })

        if (!res.ok) {
          lastError = {
            ok: false,
            configured: true,
            provider: target.provider,
            model: target.model,
            error: `${target.label} responded with HTTP ${res.status}.`,
          }
          continue
        }

        const data = (await res.json()) as {
          model?: string
          choices?: Array<{ message?: { content?: string } }>
        }
        const rawText = data.choices?.[0]?.message?.content ?? ''
        if (!rawText.trim()) {
          lastError = {
            ok: false,
            configured: true,
            provider: target.provider,
            model: target.model,
            error: `${target.label} returned an empty response.`,
          }
          continue
        }

        const parsed = safeParseJson(rawText, validSlugs)
        return {
          ok: true,
          configured: true,
          provider: target.provider,
          model: data.model?.trim() || target.model,
          reply: parsed.reply,
          recommendedSlugs: parsed.recommendedSlugs.length > 0 ? parsed.recommendedSlugs : retrieval.topics.map((t) => t.slug),
          recommendedDomain: parsed.recommendedDomain,
          navigation: retrieval.navigation,
        }
      } catch (err) {
        lastError = {
          ok: false,
          configured: true,
          provider: target.provider,
          model: target.model,
          error: err instanceof Error ? err.message : `${target.label} request failed.`,
        }
      }
    }

    return lastError
  } catch (err) {
    return {
      ok: false,
      configured: true,
      provider: status.provider,
      model: status.model,
      error: err instanceof Error ? err.message : 'Upstream AI request failed.',
    }
  }
}
