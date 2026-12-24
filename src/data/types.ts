export type DomainId =
  | 'technology'
  | 'science'
  | 'psychology'
  | 'philosophy'
  | 'mathematics'
  | 'art'
  | 'history'

export type ExplorationMode = '3d' | '2d'

export type NeuralViewPreset =
  | 'overview'
  | 'lateral'
  | 'dorsal'
  | 'core'
  | 'technology'
  | 'science'
  | 'psychology'
  | 'philosophy'
  | 'mathematics'
  | 'art'
  | 'history'
  | 'focus'

export type FormationKind =
  | 'dendrite-lattice'
  | 'wave-shell'
  | 'limbic-ring'
  | 'geodesic-poly'
  | 'callosum-arch'
  | 'ribbon-spline'
  | 'memory-strata'

export type SpecimenMotif =
  | 'ai-layers'
  | 'ml-contour'
  | 'robotics-joint'
  | 'cs-lattice'
  | 'astronomy-orbit'
  | 'physics-wave'
  | 'biology-helix'
  | 'chemistry-bond'
  | 'behavior-field'
  | 'cognitive-lens'
  | 'memory-stack'
  | 'decision-branch'
  | 'epistemology-venn'
  | 'ethics-balance'
  | 'entropy-curve'
  | 'topology-torus'
  | 'composition-ratio'
  | 'generative-wave'
  | 'archive-strata'
  | 'paradigm-arc'

export interface DomainMeta {
  id: DomainId
  label: string
  regionName: string
  anatomicalZone: string
  tagline: string
  description: string
  accent: string
  accentLight: string
  formation: FormationKind
  brainCenter: [number, number, number]
  focusCamera: { pos: [number, number, number]; target: [number, number, number]; fov: number }
}

export interface TopicSection {
  id: string
  heading: string
  paragraphs: string[]
  equation?: { expression: string; caption: string }
  marginalia?: string
}

export interface CitationItem {
  authors: string
  year: string
  title: string
  publication: string
}

export interface KnowledgeTopic {
  slug: string
  title: string
  subtitle: string
  domain: DomainId
  regionLabel: string
  era: string
  yearNumeric: number
  summary: string
  tags: string[]
  formation: FormationKind
  motif: SpecimenMotif
  brainPos: [number, number, number]
  connections: string[]
  featured?: boolean
  sections: TopicSection[]
  references: CitationItem[]
}

export interface PathStep {
  slug: string
  prompt: string
  bridge: string
}

export interface KnowledgePath {
  id: string
  title: string
  subtitle: string
  question: string
  accent: string
  steps: PathStep[]
}

export interface UserCollection {
  id: string
  name: string
  note: string
  topicSlugs: string[]
  createdAt: string
}

export interface LocalResearcher {
  name: string
  email: string
  focusDomain: DomainId | 'all'
  signedInAt: string
}
