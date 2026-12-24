import type { DomainId, DomainMeta } from './types.ts'

export const DOMAINS: DomainMeta[] = [
  {
    id: 'technology',
    label: 'Technology',
    regionName: 'Frontal Lobe',
    anatomicalZone: 'Anterior prefrontal cortex',
    tagline: 'Systems that compute, learn, sense, and act in the physical world.',
    description:
      'Executive neural circuits tracing formal computation into machine learning, artificial reasoning, and embodied robotics.',
    accent: '#D97A54',
    accentLight: '#F0A888',
    formation: 'dendrite-lattice',
    brainCenter: [2.85, 1.25, 0.25],
    focusCamera: { pos: [8.6, 3.8, 7.6], target: [2.5, 1.15, 0.2], fov: 39 },
  },
  {
    id: 'science',
    label: 'Science',
    regionName: 'Parietal Crown',
    anatomicalZone: 'Dorsal superior parietal cortex',
    tagline: 'Empirical laws governing cosmos, matter, life, and chemical bonds.',
    description:
      'Upper sensory-integrative cortex uniting orbital astronomy, wave physics, molecular biology, and structural chemistry.',
    accent: '#5AB8A4',
    accentLight: '#8ED8C7',
    formation: 'wave-shell',
    brainCenter: [0.05, 2.55, 0.05],
    focusCamera: { pos: [1.8, 8.6, 8.2], target: [0.0, 2.15, 0.0], fov: 39 },
  },
  {
    id: 'psychology',
    label: 'Psychology',
    regionName: 'Temporal Lobes',
    anatomicalZone: 'Lateral temporal and limbic cortex',
    tagline: 'How minds perceive, encode, remember, behave, and decide.',
    description:
      'Bilateral temporal pathways mapping observable behavior, perceptual priors, memory reconstruction, and judgment under risk.',
    accent: '#D8C39E',
    accentLight: '#EFE1C6',
    formation: 'limbic-ring',
    brainCenter: [0.65, -0.35, 0.2],
    focusCamera: { pos: [4.2, 0.8, 9.8], target: [0.65, -0.3, 0.5], fov: 39 },
  },
  {
    id: 'mathematics',
    label: 'Mathematics',
    regionName: 'Intraparietal Bridge',
    anatomicalZone: 'Posterior parietal sulcus',
    tagline: 'Formal structure linking entropy, proof, continuity, and space.',
    description:
      'Abstract structural junction spanning Shannon information limits and continuous topological manifolds across both hemispheres.',
    accent: '#7EB2C4',
    accentLight: '#B0D5E2',
    formation: 'geodesic-poly',
    brainCenter: [-2.2, 1.95, 0.0],
    focusCamera: { pos: [-7.4, 5.8, 7.6], target: [-2.1, 1.85, 0.0], fov: 39 },
  },
  {
    id: 'philosophy',
    label: 'Philosophy',
    regionName: 'Callosal Core',
    anatomicalZone: 'Medial prefrontal and corpus callosum',
    tagline: 'Questions of justification, truth, obligation, and collective reason.',
    description:
      'Deep commissural core connecting both hemispheres through epistemology and moral philosophy.',
    accent: '#CBB078',
    accentLight: '#E5D1A4',
    formation: 'callosum-arch',
    brainCenter: [0.25, 0.92, 0.0],
    focusCamera: { pos: [3.2, 6.2, 6.6], target: [0.2, 0.9, 0.0], fov: 38 },
  },
  {
    id: 'art',
    label: 'Art',
    regionName: 'Visual Cortex',
    anatomicalZone: 'Right occipito-temporal cortex',
    tagline: 'Proportion, chromatic perception, and algorithmic form making.',
    description:
      'Right posterior visual stream where perceptual geometry meets composition and generative rule systems.',
    accent: '#CF6E57',
    accentLight: '#EAA08E',
    formation: 'ribbon-spline',
    brainCenter: [-3.05, 0.25, 1.65],
    focusCamera: { pos: [-7.2, 2.2, 7.8], target: [-2.85, 0.25, 1.4], fov: 39 },
  },
  {
    id: 'history',
    label: 'History',
    regionName: 'Memory Stem',
    anatomicalZone: 'Occipital pole and cerebellar memory root',
    tagline: 'Long arcs of recording systems and shifting scientific paradigms.',
    description:
      'Posterior and descending tracts storing how human writing, archives, and institutions reshape what endures as knowledge.',
    accent: '#8CA397',
    accentLight: '#B8CBC0',
    formation: 'memory-strata',
    brainCenter: [-2.95, -0.5, -1.1],
    focusCamera: { pos: [-8.2, 1.4, -7.2], target: [-2.75, -0.45, -1.0], fov: 40 },
  },
]

export const DOMAIN_MAP: Record<DomainId, DomainMeta> = DOMAINS.reduce(
  (acc, item) => {
    acc[item.id] = item
    return acc
  },
  {} as Record<DomainId, DomainMeta>,
)

export const DOMAIN_IDS: DomainId[] = DOMAINS.map((d) => d.id)
