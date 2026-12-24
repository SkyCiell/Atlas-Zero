import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { DOMAINS } from '../src/data/domains.ts'
import { KNOWLEDGE_PATHS } from '../src/data/paths.ts'
import { TOPICS } from '../src/data/topics.ts'
import { retrieveKnowledge } from '../src/data/knowledgeEngine.ts'
import type { AiContextInput } from '../src/data/knowledgeEngine.ts'
import { generateGroundedAnswer, getProviderStatus } from './llm.ts'
import type { ChatTurn } from './llm.ts'

// Load local .env variables safely without overwriting existing process env or printing values
function loadLocalEnv(): void {
  const envPath = path.resolve(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue
    const eq = line.indexOf('=')
    if (eq <= 0) continue
    const key = line.slice(0, eq).trim()
    const val = line.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '')
    if (key && !(key in process.env)) {
      process.env[key] = val
    }
  }
}

loadLocalEnv()

const app = express()
const port = Number(process.env.API_PORT || 8787)
const validSlugs = new Set(TOPICS.map((t) => t.slug))
const validDomains = new Set<string>(['all', ...DOMAINS.map((d) => d.id)])

const allowedOrigins = new Set(
  (process.env.CLIENT_ORIGIN || 'http://127.0.0.1:5173,http://localhost:5173,http://127.0.0.1:4173,http://localhost:4173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
)
if (process.env.VERCEL_URL) {
  allowedOrigins.add(`https://${process.env.VERCEL_URL}`)
}
if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
  allowedOrigins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`)
}

app.disable('x-powered-by')
if (process.env.VERCEL) {
  // Vercel sits behind a reverse proxy; required for express-rate-limit client IP checks
  app.set('trust proxy', 1)
}
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-origin' } }))
app.use(
  cors({
    origin(origin, cb) {
      if (!origin || allowedOrigins.has(origin) || origin.endsWith('.vercel.app')) return cb(null, true)
      return cb(new Error('Origin not allowed by CORS policy.'))
    },
    methods: ['GET', 'POST', 'OPTIONS'],
  }),
)
app.use(express.json({ limit: '32kb' }))

const generalLimiter = rateLimit({
  windowMs: 60_000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
})

const aiLimiter = rateLimit({
  windowMs: 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Rate limit exceeded. Please wait a minute before sending more questions.' },
})

app.use('/api', generalLimiter)

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'atlas-zero-api',
    topics: TOPICS.length,
    databaseConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    ai: getProviderStatus(),
  })
})

const PROVIDER_LABELS: Record<string, string> = {
  gemini: 'Gemini',
  openrouter: 'OpenRouter',
  bazaarlink: 'BazaarLink',
  openai: 'OpenAI',
}

app.get('/api/ai/status', (_req, res) => {
  const ai = getProviderStatus()
  res.json({
    ...ai,
    databaseConfigured: Boolean(process.env.DATABASE_URL?.trim()),
    topicsCount: TOPICS.length,
    message: ai.configured
      ? `Connected to ${PROVIDER_LABELS[ai.provider] ?? ai.provider} (${ai.model}).`
      : 'No server LLM key is configured. Set OPENROUTER_API_KEY, GEMINI_API_KEY, BAZAARLINK_API_KEY, or OPENAI_API_KEY in .env to enable live AI generation.',
  })
})

app.get('/api/corpus', (_req, res) => {
  res.json({
    domains: DOMAINS,
    paths: KNOWLEDGE_PATHS,
    topics: TOPICS.map(({ slug, title, domain, subtitle, summary, regionLabel, era, connections, references }) => ({
      slug,
      title,
      domain,
      subtitle,
      summary,
      regionLabel,
      era,
      connections,
      references,
    })),
  })
})

function validateContext(raw: unknown): AiContextInput {
  if (!raw || typeof raw !== 'object') return {}
  const obj = raw as Record<string, unknown>
  const mode = obj.mode === '2d' ? '2d' : obj.mode === '3d' ? '3d' : undefined
  const rawDomain = typeof obj.activeDomain === 'string' && validDomains.has(obj.activeDomain) ? obj.activeDomain : undefined
  const rawSlug = typeof obj.selectedSlug === 'string' && validSlugs.has(obj.selectedSlug) ? obj.selectedSlug : null
  const route = typeof obj.route === 'string' ? obj.route.slice(0, 160) : undefined
  return {
    route,
    mode,
    activeDomain: rawDomain as AiContextInput['activeDomain'],
    selectedSlug: rawSlug,
  }
}

function validateHistory(raw: unknown): ChatTurn[] {
  if (!Array.isArray(raw)) return []
  const cleaned: ChatTurn[] = []
  for (const item of raw.slice(-12)) {
    if (!item || typeof item !== 'object') continue
    const rec = item as Record<string, unknown>
    const role = rec.role === 'assistant' ? 'assistant' : rec.role === 'user' ? 'user' : null
    const content = typeof rec.content === 'string' ? rec.content.trim().slice(0, 1600) : ''
    if (role && content) cleaned.push({ role, content })
  }
  return cleaned
}

app.post('/api/ai/chat', aiLimiter, async (req, res) => {
  const body = (req.body ?? {}) as Record<string, unknown>
  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (!message || message.length > 1200) {
    res.status(400).json({
      error: 'Provide a non-empty message under 1,200 characters.',
    })
    return
  }

  const context = validateContext(body.context)
  const history = validateHistory(body.history)
  const retrieval = retrieveKnowledge(message, context)
  const outcome = await generateGroundedAnswer(message, history, context, retrieval, validSlugs)

  if (outcome.ok && outcome.reply) {
    res.json({
      mode: 'llm',
      configured: true,
      provider: outcome.provider,
      model: outcome.model,
      reply: outcome.reply,
      navigation: outcome.navigation,
      recommendedSlugs: outcome.recommendedSlugs ?? retrieval.topics.map((t) => t.slug),
      recommendedDomain: outcome.recommendedDomain ?? (retrieval.navigation?.domain !== 'all' ? retrieval.navigation?.domain ?? null : null),
      citations: retrieval.citations,
      contextSummary: retrieval.contextSummary,
    })
    return
  }

  if (!outcome.configured) {
    res.status(503).json({
      mode: 'unconfigured',
      configured: false,
      provider: 'none',
      model: null,
      error: 'Live LLM generation requires GEMINI_API_KEY or OPENAI_API_KEY in server .env.',
      corpusLookup: {
        source: 'local-corpus',
        reply: retrieval.lookupSummary,
        navigation: retrieval.navigation,
        recommendedSlugs: retrieval.topics.map((t) => t.slug),
        recommendedDomain: retrieval.navigation?.domain && retrieval.navigation.domain !== 'all' ? retrieval.navigation.domain : null,
        citations: retrieval.citations,
        contextSummary: retrieval.contextSummary,
      },
    })
    return
  }

  res.status(502).json({
    mode: 'provider-error',
    configured: true,
    provider: outcome.provider,
    model: outcome.model,
    error: outcome.error || 'Upstream AI provider failed to respond.',
    corpusLookup: {
      source: 'local-corpus',
      reply: retrieval.lookupSummary,
      navigation: retrieval.navigation,
      recommendedSlugs: retrieval.topics.map((t) => t.slug),
      recommendedDomain: retrieval.navigation?.domain && retrieval.navigation.domain !== 'all' ? retrieval.navigation.domain : null,
      citations: retrieval.citations,
      contextSummary: retrieval.contextSummary,
    },
  })
})

app.use((err: Error & { status?: number; type?: string }, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (err.type === 'entity.parse.failed' || err.status === 400) {
    res.status(400).json({ error: 'Invalid JSON request body.' })
    return
  }
  if (err.message.includes('CORS')) {
    res.status(403).json({ error: err.message })
    return
  }
  res.status(500).json({ error: 'Unexpected server error.' })
})

const isDirectExecution =
  !process.env.VERCEL &&
  process.argv[1] !== undefined &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))

if (isDirectExecution) {
  const server = app.listen(port, '127.0.0.1', () => {
    const ai = getProviderStatus()
    console.log(`ATLAS ZERO API listening on http://127.0.0.1:${port} (AI configured: ${ai.configured ? ai.provider : 'no'})`)
  })

  const shutdown = () => {
    server.close(() => process.exit(0))
  }
  process.on('SIGINT', shutdown)
  process.on('SIGTERM', shutdown)
}

export { app }
export default app
