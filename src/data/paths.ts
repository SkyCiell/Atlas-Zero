import type { KnowledgePath } from './types.ts'

export const KNOWLEDGE_PATHS: KnowledgePath[] = [
  {
    id: 'minds-and-machines',
    title: 'Minds to Machines',
    subtitle: 'Tracing synaptic links from Temporal Lobes into the Frontal Lobe',
    question: 'How do human perception, memory, and reasoning inspire artificial systems?',
    accent: '#D97A54',
    steps: [
      { slug: 'cognitive-science', prompt: 'Start in the anterior temporal cortex studying priors and attention.', bridge: 'Information-processing models of perception laid the blueprint for artificial networks.' },
      { slug: 'memory', prompt: 'Trace medial temporal consolidation against indexed storage.', bridge: 'Recall mechanics motivate attention buffers and retrieval-augmented architectures.' },
      { slug: 'artificial-intelligence', prompt: 'Cross forward into the prefrontal cluster of formal agency.', bridge: 'Modern models pair representation learning with symbolic planning.' },
      { slug: 'robotics', prompt: 'Ground intelligence in torque, sensors, and physical inertia.', bridge: 'Embodied feedback exposes constraints purely digital benchmarks hide.' },
    ],
  },
  {
    id: 'uncertainty-and-choice',
    title: 'Learning Under Uncertainty',
    subtitle: 'Linking human judgment heuristics to optimization and ethics',
    question: 'How do biological and artificial agents act with incomplete information?',
    accent: '#D8C39E',
    steps: [
      { slug: 'human-behavior', prompt: 'Map how context and feedback loops drive everyday action.', bridge: 'Observable choice patterns reveal environmental incentives.' },
      { slug: 'decision-making', prompt: 'Inspect bounded rationality and asymmetric loss sensitivity.', bridge: 'Formal utility diverges sharply from empirical human priors.' },
      { slug: 'machine-learning', prompt: 'Move anteriorly to gradient optimization across empirical loss.', bridge: 'Statistical regularization addresses variance just as caution tempers risk.' },
      { slug: 'ethics', prompt: 'Return to the callosal core to weigh fairness and consequences.', bridge: 'Optimization objectives inevitably embed value choices.' },
    ],
  },
  {
    id: 'matter-to-life',
    title: 'Cosmic Dust to Living Code',
    subtitle: 'Sweeping across the dorsal Parietal Crown from cosmos to cell',
    question: 'How do physical symmetries and chemical bonds assemble self-replicating life?',
    accent: '#5AB8A4',
    steps: [
      { slug: 'astronomy', prompt: 'Begin atop the right parietal cortex decoding stellar spectra.', bridge: 'Stellar fusion forges carbon, nitrogen, and oxygen across cosmic time.' },
      { slug: 'physics', prompt: 'Cross the crown to symmetry, conservation, and entropy.', bridge: 'Free-energy gradients drive local molecular ordering.' },
      { slug: 'chemistry', prompt: 'Inspect tetrahedral bonding and orbital geometry.', bridge: 'Valence rules produce stable polymer backbones.' },
      { slug: 'biology', prompt: 'Conclude at heritable molecular code and living organization.', bridge: 'Molecular geometry becomes adaptable information.' },
    ],
  },
  {
    id: 'formal-truth-to-meaning',
    title: 'Truth, Proof, and Revision',
    subtitle: 'Connecting Posterior Archives, Parietal Physics, and the Callosal Core',
    question: 'How do societies verify claims, survive anomalies, and preserve evidence?',
    accent: '#CBB078',
    steps: [
      { slug: 'writing-and-archives', prompt: 'Start in the occipital archive tracing externalized script.', bridge: 'Durable texts let distant scholars compare claims directly.' },
      { slug: 'scientific-revolutions', prompt: 'Descend to the memory root where paradigms reorganize.', bridge: 'Persistent anomalies force conceptual frameworks to rebuild.' },
      { slug: 'epistemology', prompt: 'Ascend into the callosal bridge analyzing justification.', bridge: 'Evidence rules separate reliable inquiry from lucky belief.' },
      { slug: 'information-theory', prompt: 'Step to the intraparietal sulcus quantifying signal and noise.', bridge: 'Channel limits govern how accurately evidence travels across time.' },
    ],
  },
  {
    id: 'signal-to-expression',
    title: 'Signal to Expression',
    subtitle: 'From mathematical structure into the right Visual Cortex',
    question: 'How do formal rules and continuous geometry produce perceptual beauty?',
    accent: '#CF6E57',
    steps: [
      { slug: 'topology', prompt: 'Inspect invariants preserved under continuous bending.', bridge: 'Spatial connectivity underpins visual legibility.' },
      { slug: 'information-theory', prompt: 'Balance redundancy against novelty and surprise.', bridge: 'Pure predictability bores; pure randomness overwhelms.' },
      { slug: 'generative-aesthetics', prompt: 'Enter the right visual stream encoding procedural systems.', bridge: 'Simple rules iterate into complex organic variation.' },
      { slug: 'visual-composition', prompt: 'Conclude with chromatic adjacency and asymmetric weight.', bridge: 'Contrast shapes attention before conscious reading begins.' },
    ],
  },
  {
    id: 'physical-intelligence',
    title: 'Physics of Computation',
    subtitle: 'Connecting hardware limits, natural law, and physical agents',
    question: 'Why do energy, noise, and mechanics bound every intelligent machine?',
    accent: '#7EB2C4',
    steps: [
      { slug: 'physics', prompt: 'Anchor entropy, heat dissipation, and symmetry constraints.', bridge: 'Physical laws set hard lower bounds on signal efficiency.' },
      { slug: 'computer-science', prompt: 'Translate physical switching into logic gates and algorithms.', bridge: 'Discrete abstraction rides atop analog thermal hardware.' },
      { slug: 'machine-learning', prompt: 'Measure optimization dynamics across high-dimensional loss terrain.', bridge: 'Training cost scales tightly with data, compute, and energy.' },
      { slug: 'robotics', prompt: 'Return computation to mechanical joints and real inertia.', bridge: 'Control theory bridges mathematical models and physical force.' },
    ],
  },
]
