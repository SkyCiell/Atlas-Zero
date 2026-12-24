import { DOMAINS, DOMAIN_MAP } from './domains.ts'
import { KNOWLEDGE_PATHS } from './paths.ts'
import { TOPICS } from './topics.ts'
import type { DomainId, KnowledgeTopic } from './types.ts'

export interface AiContextInput {
  route?: string
  mode?: '3d' | '2d'
  activeDomain?: DomainId | 'all'
  selectedSlug?: string | null
}

export interface NavigationDirective {
  type: 'topic' | 'domain' | 'mode' | 'path' | 'overview' | 'page'
  target: string
  label: string
  mode?: '3d' | '2d'
  domain?: DomainId | 'all'
  slug?: string
}

export interface CitationItem {
  topicSlug: string
  topicTitle: string
  authors: string
  year: string
  title: string
  publication: string
}

export interface RetrievalResult {
  topics: KnowledgeTopic[]
  citations: CitationItem[]
  navigation: NavigationDirective | null
  contextSummary: string
  promptContext: string
  lookupSummary: string
}

const DOMAIN_KEYWORDS: Record<DomainId, string[]> = {
  technology: ['technology', 'tech', 'computing', 'computation', 'engineering', 'frontal lobe'],
  science: ['science', 'sciences', 'parietal', 'natural law'],
  psychology: ['psychology', 'psych', 'temporal lobe', 'limbic', 'human mind'],
  mathematics: ['mathematics', 'math', 'maths', 'intraparietal', 'formal'],
  philosophy: ['philosophy', 'callosum', 'callosal', 'moral', 'metaphysics'],
  art: ['art', 'arts', 'aesthetics', 'visual cortex', 'design'],
  history: ['history', 'archive', 'archives', 'memory stem', 'occipital', 'past'],
}

const NAV_VERB_RE = /\b(take me|go to|open|show me|navigate|visit|focus|zoom|switch to|move to|fly to|bring me|explore|head to)\b/i

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was',
  'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now',
  'old', 'see', 'two', 'way', 'who', 'did', 'its', 'let', 'put', 'say', 'she', 'too',
  'use', 'what', 'with', 'about', 'this', 'that', 'from', 'they', 'been', 'have',
  'into', 'more', 'some', 'such', 'than', 'them', 'then', 'when', 'where', 'which',
  'while', 'does', 'explain', 'tell', 'show', 'take', 'related', 'between', 'step',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w))
}

export function detectNavigationIntent(query: string): NavigationDirective | null {
  const q = query.trim().toLowerCase()
  const hasNavVerb = NAV_VERB_RE.test(q)

  if (/\b(2d map|2d graph|knowledge graph|switch to 2d|flat map|graph view)\b/i.test(q) && (hasNavVerb || q.length < 28)) {
    return { type: 'mode', target: '/universe?mode=2d', label: 'Open 2D map', mode: '2d' }
  }
  if (/\b(3d brain|3d view|3d universe|switch to 3d|brain view|neural view)\b/i.test(q) && (hasNavVerb || q.length < 28)) {
    return { type: 'mode', target: '/universe?mode=3d', label: 'Open 3D brain', mode: '3d' }
  }
  if (/\b(overview|full brain|all regions|reset camera|show everything|whole brain)\b/i.test(q) && hasNavVerb) {
    return { type: 'overview', target: '/universe?mode=3d', label: 'Show brain overview', mode: '3d', domain: 'all' }
  }
  if (/\b(collections|saved topics|study sets)\b/i.test(q) && hasNavVerb) {
    return { type: 'page', target: '/collections', label: 'Open Collections' }
  }
  if (/\b(knowledge paths|learning paths|guided paths)\b/i.test(q) && hasNavVerb) {
    return { type: 'page', target: '/paths', label: 'Open Knowledge Paths' }
  }

  for (const path of KNOWLEDGE_PATHS) {
    if (q.includes(path.title.toLowerCase())) {
      return { type: 'path', target: `/paths?path=${path.id}`, label: `Open path: ${path.title}` }
    }
  }

  if (hasNavVerb) {
    const sortedTopics = [...TOPICS].sort((a, b) => b.title.length - a.title.length)
    for (const topic of sortedTopics) {
      const titleLow = topic.title.toLowerCase()
      const shortMatch = topic.slug === 'artificial-intelligence' && /\b(ai|artificial intelligence)\b/.test(q)
      const mlMatch = topic.slug === 'machine-learning' && /\b(ml|machine learning|neural networks?)\b/.test(q)
      const csMatch = topic.slug === 'computer-science' && /\b(cs|computer science|algorithms?)\b/.test(q)
      const infoMatch = topic.slug === 'information-theory' && /\b(shannon|information theory|entropy)\b/.test(q)
      if (q.includes(titleLow) || shortMatch || mlMatch || csMatch || infoMatch) {
        return {
          type: 'topic',
          target: `/universe?mode=3d&topic=${topic.slug}&domain=${topic.domain}`,
          label: `Focus ${topic.title}`,
          mode: '3d',
          domain: topic.domain,
          slug: topic.slug,
        }
      }
    }

    for (const domain of DOMAINS) {
      if (DOMAIN_KEYWORDS[domain.id].some((kw) => q.includes(kw))) {
        return {
          type: 'domain',
          target: `/universe?mode=3d&domain=${domain.id}`,
          label: `Go to ${domain.label}`,
          mode: '3d',
          domain: domain.id,
        }
      }
    }
  }

  return null
}

function scoreTopic(topic: KnowledgeTopic, query: string, tokens: string[], ctx: AiContextInput, navigation: NavigationDirective | null): number {
  const q = query.toLowerCase()
  let score = 0

  const titleLow = topic.title.toLowerCase()
  if (q.includes(titleLow)) score += 18
  if (topic.slug === 'artificial-intelligence' && /\b(ai|llm|neural)\b/.test(q)) score += 12
  if (topic.slug === 'machine-learning' && /\b(ml|neural network|training|gradient|deep learning)\b/.test(q)) score += 12
  if (topic.slug === 'cognitive-science' && /\b(perception|attention|mind|cognitive)\b/.test(q)) score += 8
  if (topic.slug === 'decision-making' && /\b(bias|choice|heuristics?|prospect|decision)\b/.test(q)) score += 8
  if (topic.slug === 'astronomy' && /\b(stars?|galax|cosmic|planet|orbit|space)\b/.test(q)) score += 9
  if (topic.slug === 'epistemology' && /\b(truth|belief|gettier|popper|epistem|justif)\b/.test(q)) score += 11
  if (topic.slug === 'ethics' && /\b(moral|justice|rawls|kant|duty|ethic)\b/.test(q)) score += 11
  if (topic.slug === 'information-theory' && /\b(shannon|bits?|compression|channel|entropy)\b/.test(q)) score += 11
  if (topic.slug === 'topology' && /\b(manifold|euler|bridges|homotop|topolog)\b/.test(q)) score += 11
  if (topic.slug === 'visual-composition' && /\b(color|albers|composition|proportion|contrast)\b/.test(q)) score += 9
  if (topic.slug === 'generative-aesthetics' && /\b(procedural|generative|algorithmic art|emergence)\b/.test(q)) score += 10
  if (topic.slug === 'writing-and-archives' && /\b(writing|print|tablet|archive|literacy|press)\b/.test(q)) score += 10
  if (topic.slug === 'scientific-revolutions' && /\b(kuhn|paradigm|revolution|anomal)\b/.test(q)) score += 11

  const body = [
    topic.title,
    topic.subtitle,
    topic.summary,
    topic.era,
    topic.regionLabel,
    DOMAIN_MAP[topic.domain].label,
    DOMAIN_MAP[topic.domain].regionName,
    ...topic.tags,
    ...topic.sections.flatMap((s) => [s.heading, ...s.paragraphs, s.equation?.expression ?? '', s.marginalia ?? '']),
    ...topic.references.map((r) => `${r.authors} ${r.title}`),
  ]
    .join(' ')
    .toLowerCase()

  for (const tok of tokens) {
    if (titleLow.includes(tok)) score += 6
    else if (topic.tags.some((t) => t.toLowerCase().includes(tok))) score += 4
    else if (body.includes(tok)) score += 2
  }

  const asksAboutCurrent = /\b(this|here|current|it|related|connected|explain|step by step)\b/i.test(query)
  if (ctx.selectedSlug === topic.slug && asksAboutCurrent && !navigation) {
    score += 10
  } else if (ctx.selectedSlug && asksAboutCurrent && !navigation) {
    const selected = TOPICS.find((t) => t.slug === ctx.selectedSlug)
    if (selected?.connections.includes(topic.slug)) score += 4
  }

  if (ctx.activeDomain && ctx.activeDomain !== 'all' && topic.domain === ctx.activeDomain && !navigation && score > 0) {
    score += 1
  }

  return score
}

export function retrieveKnowledge(query: string, ctx: AiContextInput = {}): RetrievalResult {
  const tokens = tokenize(query)
  const navigation = detectNavigationIntent(query)

  const ranked = TOPICS.map((topic) => ({
    topic,
    score: scoreTopic(topic, query, tokens, ctx, navigation),
  })).sort((a, b) => b.score - a.score)

  const topScore = ranked[0]?.score ?? 0
  const minThreshold = topScore >= 12 ? Math.max(6, topScore * 0.35) : 3
  const matched =
    navigation?.type === 'topic' && navigation.slug
      ? [TOPICS.find((t) => t.slug === navigation.slug)!].filter(Boolean)
      : navigation?.type === 'domain' && navigation.domain && navigation.domain !== 'all'
        ? TOPICS.filter((t) => t.domain === navigation.domain).slice(0, 4)
        : ranked.filter((r) => r.score >= minThreshold).slice(0, 4).map((r) => r.topic)

  const selSlug = ctx.selectedSlug ?? null
  const topics =
    matched.length > 0
      ? matched
      : selSlug
        ? TOPICS.filter((t) => t.slug === selSlug || t.connections.includes(selSlug)).slice(0, 3)
        : ranked.slice(0, 3).map((r) => r.topic)

  const citations: CitationItem[] = topics.flatMap((t) =>
    t.references.slice(0, 2).map((ref) => ({
      topicSlug: t.slug,
      topicTitle: t.title,
      authors: ref.authors,
      year: ref.year,
      title: ref.title,
      publication: ref.publication,
    })),
  )

  const activeTopic = ctx.selectedSlug ? TOPICS.find((t) => t.slug === ctx.selectedSlug) : null
  const contextSummary = activeTopic
    ? `Viewing ${activeTopic.title} in ${DOMAIN_MAP[activeTopic.domain].regionName} (${DOMAIN_MAP[activeTopic.domain].label}, ${ctx.mode === '2d' ? '2D map' : '3D brain'}).`
    : ctx.activeDomain && ctx.activeDomain !== 'all'
      ? `Viewing ${DOMAIN_MAP[ctx.activeDomain].regionName} (${DOMAIN_MAP[ctx.activeDomain].label}, ${ctx.mode === '2d' ? '2D map' : '3D brain'}).`
      : `Viewing the full ATLAS ZERO neural universe (${DOMAINS.map((d) => d.label).join(', ')}).`

  const promptContext = topics
    .map((t) => {
      const refs = t.references.map((r) => `${r.authors} (${r.year}). ${r.title}. ${r.publication}.`).join(' | ')
      const sections = t.sections
        .map((s) => `${s.heading}: ${s.paragraphs.join(' ')}${s.equation ? ` Equation: ${s.equation.expression}` : ''}`)
        .join('\n')
      return [
        `TOPIC: ${t.title} [slug=${t.slug}, domain=${DOMAIN_MAP[t.domain].label}, region=${t.regionLabel}, era=${t.era}]`,
        `SUMMARY: ${t.summary}`,
        `CONNECTED_TO: ${t.connections.join(', ')}`,
        sections,
        `REFERENCES: ${refs}`,
      ].join('\n')
    })
    .join('\n\n---\n\n')

  const isRelationshipAsk = /\b(relat\w*|connect\w*|compare\w*|difference\w*|link\w*|between)\b/i.test(query)
  const isStepAsk = /\b(step|learn|path|guide|beginner|start)\b/i.test(query)
  let lookupSummary = ''

  if (navigation && topics.length > 0 && /\b(take me|go to|show me|open|fly to|head to|visit|switch to)\b/i.test(query)) {
    const primary = topics[0]
    lookupSummary = `${navigation.label}. From the ATLAS ZERO catalog: ${primary.summary}`
  } else if (isRelationshipAsk && topics.length >= 2) {
    const a = topics[0]
    const b = topics[1]
    const directlyConnected = a.connections.includes(b.slug) || b.connections.includes(a.slug)
    lookupSummary = `${a.title} (${DOMAIN_MAP[a.domain].label}) and ${b.title} (${DOMAIN_MAP[b.domain].label}) are ${directlyConnected ? 'directly connected by a neural pathway in ATLAS ZERO' : 'paired here by shared topic keywords'}.\n\n${a.title}: ${a.summary}\n\n${b.title}: ${b.summary}`
  } else if (isStepAsk && topics.length > 0) {
    const primary = topics[0]
    const pathMatch = KNOWLEDGE_PATHS.find((p) => p.steps.some((s) => s.slug === primary.slug))
    if (pathMatch) {
      const stepsText = pathMatch.steps
        .map((st, idx) => {
          const item = TOPICS.find((t) => t.slug === st.slug)
          return `${idx + 1}. ${item?.title ?? st.slug}: ${st.prompt}`
        })
        .join('\n')
      lookupSummary = `Suggested sequence from "${pathMatch.title}" (${pathMatch.question}):\n${stepsText}`
    } else {
      lookupSummary = `${primary.title}: ${primary.summary}\n\nRelated topics: ${primary.connections.map((s) => TOPICS.find((t) => t.slug === s)?.title ?? s).join(', ')}.`
    }
  } else if (topics.length > 0) {
    const primary = topics[0]
    const firstSec = primary.sections[0]
    lookupSummary = `${primary.title} (${DOMAIN_MAP[primary.domain].label}, ${primary.regionLabel}): ${primary.summary}${firstSec ? `\n\n${firstSec.heading}: ${firstSec.paragraphs[0]}` : ''}`
  } else {
    lookupSummary = `No matching entries were found in the ${TOPICS.length} curated ATLAS ZERO topics.`
  }

  return {
    topics,
    citations,
    navigation,
    contextSummary,
    promptContext,
    lookupSummary,
  }
}
