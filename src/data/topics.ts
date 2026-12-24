import type { KnowledgeTopic } from './types.ts'

export const TOPICS: KnowledgeTopic[] = [
  // ================= TECHNOLOGY (Anterior Frontal / Prefrontal, +X) =================
  {
    slug: 'artificial-intelligence',
    title: 'Artificial Intelligence',
    subtitle: 'Designing computational systems capable of reasoning, perception, and planning',
    domain: 'technology',
    regionLabel: 'Right prefrontal cortex',
    era: '1956 Dartmouth',
    yearNumeric: 1956,
    summary:
      'Investigates how formal representations, search algorithms, probabilistic inference, and neural networks produce goal-directed behavior across uncertain environments.',
    tags: ['reasoning', 'search', 'neural-systems', 'agency'],
    formation: 'dendrite-lattice',
    motif: 'ai-layers',
    brainPos: [3.45, 1.35, 1.2],
    connections: ['machine-learning', 'computer-science', 'cognitive-science', 'robotics', 'epistemology'],
    featured: true,
    sections: [
      {
        id: 'foundations',
        heading: 'Symbolic and statistical paradigms',
        paragraphs: [
          'Early artificial intelligence concentrated on explicit logical rules and heuristic tree search, excelling at structured tasks such as theorem proving and deterministic games.',
          'Contemporary systems couple large-scale statistical modeling with representation learning, extracting patterns directly from sensory, linguistic, and multimodal corpora rather than relying solely on hand-authored axioms.',
        ],
      },
      {
        id: 'alignment-and-evaluation',
        heading: 'Generalization and reliability',
        paragraphs: [
          'High benchmark accuracy can conceal brittle reasoning under distribution shift. Evaluating intelligence requires measuring robustness, interpretability, and calibrated uncertainty alongside raw task performance.',
        ],
        marginalia:
          'Coined at the 1956 Dartmouth Summer Research Project organized by John McCarthy, Marvin Minsky, Nathaniel Rochester, and Claude Shannon.',
      },
    ],
    references: [
      {
        authors: 'Turing, A. M.',
        year: '1950',
        title: 'Computing Machinery and Intelligence',
        publication: 'Mind, 59, 433',
      },
      {
        authors: 'Russell, S. & Norvig, P.',
        year: '2020',
        title: 'Artificial Intelligence: A Modern Approach (4th ed.)',
        publication: 'Pearson',
      },
    ],
  },
  {
    slug: 'machine-learning',
    title: 'Machine Learning',
    subtitle: 'Inferring predictive structure by optimizing objectives over empirical data',
    domain: 'technology',
    regionLabel: 'Left prefrontal cortex',
    era: '1958 Perceptron to present',
    yearNumeric: 1986,
    summary:
      'Replaces rigid explicit programming with parameterized models adjusted iteratively via gradient optimization to minimize loss while generalizing beyond training examples.',
    tags: ['optimization', 'gradients', 'generalization', 'statistics'],
    formation: 'dendrite-lattice',
    motif: 'ml-contour',
    brainPos: [3.1, 0.42, -1.25],
    connections: ['artificial-intelligence', 'computer-science', 'decision-making', 'physics', 'information-theory'],
    sections: [
      {
        id: 'optimization-geometry',
        heading: 'Loss landscapes and backpropagation',
        paragraphs: [
          'Training deep networks navigates high-dimensional parameter surfaces filled with saddle points, flat basins, and narrow ravines. Reverse-mode automatic differentiation computes exact gradients with respect to millions or billions of weights.',
        ],
        equation: {
          expression: 'theta_(t+1) = theta_t - eta * grad(L(theta_t))',
          caption: 'Iterative gradient descent step with learning rate eta minimizing objective L.',
        },
      },
      {
        id: 'bias-variance',
        heading: 'Capacity and generalization',
        paragraphs: [
          'Effective learning balances model expressivity against regularization and data diversity, ensuring fitted representations capture underlying signal rather than memorizing sampling noise.',
        ],
      },
    ],
    references: [
      {
        authors: 'Rumelhart, D. E., Hinton, G. E. & Williams, R. J.',
        year: '1986',
        title: 'Learning Representations by Back-Propagating Errors',
        publication: 'Nature, 323, 533',
      },
    ],
  },
  {
    slug: 'robotics',
    title: 'Robotics',
    subtitle: 'Closing the loop between computation, sensing, and physical actuation',
    domain: 'technology',
    regionLabel: 'Left superior frontal gyrus',
    era: '1961 Unimate to present',
    yearNumeric: 1961,
    summary:
      'Integrates rigid-body kinematics, feedback control, perception, and embedded computing so machines navigate and manipulate real-world objects under friction and uncertainty.',
    tags: ['kinematics', 'control', 'sensors', 'embodiment'],
    formation: 'dendrite-lattice',
    motif: 'robotics-joint',
    brainPos: [2.2, 2.05, -1.05],
    connections: ['artificial-intelligence', 'physics', 'human-behavior', 'ethics'],
    sections: [
      {
        id: 'forward-inverse-kinematics',
        heading: 'Kinematics and control loops',
        paragraphs: [
          'Forward kinematics maps joint angles into end-effector coordinates, while inverse kinematics solves the harder problem of choosing smooth, collision-free joint trajectories to reach a target pose.',
          'Closed-loop PID and model-predictive controllers constantly correct torque against unmodeled disturbances like compliance, slip, and payload variation.',
        ],
      },
    ],
    references: [
      {
        authors: 'Craig, J. J.',
        year: '2017',
        title: 'Introduction to Robotics: Mechanics and Control (4th ed.)',
        publication: 'Pearson',
      },
    ],
  },
  {
    slug: 'computer-science',
    title: 'Computer Science',
    subtitle: 'Formal limits of algorithms, complexity, memory, and information structures',
    domain: 'technology',
    regionLabel: 'Right lateral frontal cortex',
    era: '1936 Turing Machine',
    yearNumeric: 1936,
    summary:
      'Establishes what can be computed in principle, how fast algorithms scale with input size, and how hardware hierarchies organize logic gates into reliable distributed software.',
    tags: ['algorithms', 'complexity', 'architecture', 'logic'],
    formation: 'dendrite-lattice',
    motif: 'cs-lattice',
    brainPos: [2.05, 0.85, 1.9],
    connections: ['artificial-intelligence', 'machine-learning', 'memory', 'physics', 'information-theory', 'generative-aesthetics'],
    sections: [
      {
        id: 'computability',
        heading: 'Computability and asymptotic cost',
        paragraphs: [
          'Alonzo Church and Alan Turing independently formalized mechanical computation in 1936, proving fundamental undecidable problems such as the halting problem.',
          'Complexity theory classifies tractable versus intractable growth rates, separating polynomial-time procedures from exponential search spaces.',
        ],
      },
    ],
    references: [
      {
        authors: 'Turing, A. M.',
        year: '1936',
        title: 'On Computable Numbers, with an Application to the Entscheidungsproblem',
        publication: 'Proceedings of the London Mathematical Society, s2-42, 230',
      },
    ],
  },

  // ================= SCIENCE (Dorsal Superior Parietal Crown, +Y) =================
  {
    slug: 'astronomy',
    title: 'Astronomy',
    subtitle: 'Observing electromagnetic and gravitational signals across cosmic time',
    domain: 'science',
    regionLabel: 'Right superior parietal lobe',
    era: '1609 telescopic to present',
    yearNumeric: 1609,
    summary:
      'Maps planetary systems, stellar lifecycles, galaxies, and relic cosmic radiation by decoding spectra, brightness variations, and spacetime curvature across vast distances.',
    tags: ['cosmology', 'spectroscopy', 'orbits', 'radiation'],
    formation: 'wave-shell',
    motif: 'astronomy-orbit',
    brainPos: [-0.35, 2.75, 1.15],
    connections: ['physics', 'chemistry', 'artificial-intelligence', 'scientific-revolutions'],
    featured: true,
    sections: [
      {
        id: 'multi-wavelength',
        heading: 'Light as cosmic archive',
        paragraphs: [
          'Because light travels at finite speed, deeper telescopic surveys peer directly into earlier epochs. Spectral absorption and emission lines identify chemical composition, velocity shifts, and magnetic field strengths from afar.',
          'Combining optical, infrared, radio, X-ray, and gravitational-wave detectors now reconstructs extreme events from merging compact objects to the 2.725 K cosmic microwave background.',
        ],
      },
    ],
    references: [
      {
        authors: 'Penzias, A. A. & Wilson, R. W.',
        year: '1965',
        title: 'A Measurement of Excess Antenna Temperature at 4080 Mc/s',
        publication: 'Astrophysical Journal, 142, 419',
      },
    ],
  },
  {
    slug: 'physics',
    title: 'Physics',
    subtitle: 'Symmetry, fields, energy, and wave dynamics across spatial scales',
    domain: 'science',
    regionLabel: 'Left superior parietal lobe',
    era: '1687 Principia to present',
    yearNumeric: 1918,
    summary:
      'Formulates quantitative laws linking continuous symmetries, conservation principles, quantum wave interference, and statistical thermodynamics from subatomic particles to spacetime.',
    tags: ['mechanics', 'quantum', 'thermodynamics', 'symmetry'],
    formation: 'wave-shell',
    motif: 'physics-wave',
    brainPos: [-0.8, 2.68, -1.25],
    connections: ['astronomy', 'chemistry', 'robotics', 'computer-science', 'machine-learning', 'topology'],
    sections: [
      {
        id: 'symmetry-and-waves',
        heading: 'Invariance and superposition',
        paragraphs: [
          'Emmy Noether proved in 1918 that every continuous symmetry of a physical action guarantees a conserved quantity, uniting spacetime geometry directly with energy and momentum.',
          'At atomic scales, matter displays wave interference and quantized energy levels governed by unitary evolution until entanglement with external environments causes decoherence.',
        ],
        equation: {
          expression: 'S = k_B ln(W)',
          caption: 'Statistical entropy connecting microscopic multiplicity W to bulk heat flow.',
        },
      },
    ],
    references: [
      {
        authors: 'Noether, E.',
        year: '1918',
        title: 'Invariante Variationsprobleme',
        publication: 'Nachrichten von der Gesellschaft der Wissenschaften zu Gottingen, 235',
      },
    ],
  },
  {
    slug: 'biology',
    title: 'Biology',
    subtitle: 'Self-replicating information, metabolic architecture, and evolution',
    domain: 'science',
    regionLabel: 'Left mid-parietal cortex',
    era: '1859 Natural Selection to present',
    yearNumeric: 1953,
    summary:
      'Studies how molecular structures store heritable code, harvest free energy far from equilibrium, and evolve adaptive cellular, neural, and ecological organization.',
    tags: ['genetics', 'evolution', 'cells', 'morphology'],
    formation: 'wave-shell',
    motif: 'biology-helix',
    brainPos: [0.65, 2.28, -1.8],
    connections: ['chemistry', 'cognitive-science', 'memory', 'human-behavior'],
    sections: [
      {
        id: 'sequence-to-form',
        heading: 'From molecular code to living structure',
        paragraphs: [
          'Double-stranded DNA encodes genetic sequences replicated reliably across generations, while single-stranded RNA folds into catalytic and regulatory architectures governing cellular expression.',
          'At tissue and ecosystem scales, feedback gradients, reaction-diffusion chemistry, and symbiotic exchange networks build resilient macroscopic structure.',
        ],
      },
    ],
    references: [
      {
        authors: 'Watson, J. D. & Crick, F. H. C.',
        year: '1953',
        title: 'Molecular Structure of Nucleic Acids',
        publication: 'Nature, 171, 737',
      },
    ],
  },
  {
    slug: 'chemistry',
    title: 'Chemistry',
    subtitle: 'Electronic bonding, molecular geometry, and energy transformations',
    domain: 'science',
    regionLabel: 'Right mid-parietal cortex',
    era: '1869 Periodic Law to present',
    yearNumeric: 1869,
    summary:
      'Explains how valence electron orbitals bond atoms into three-dimensional molecules, crystals, and catalysts whose interactions drive material science and biochemistry.',
    tags: ['bonding', 'orbitals', 'kinetics', 'materials'],
    formation: 'wave-shell',
    motif: 'chemistry-bond',
    brainPos: [0.58, 2.18, 1.9],
    connections: ['physics', 'biology', 'astronomy'],
    sections: [
      {
        id: 'periodic-structure',
        heading: 'Structure determines reactivity',
        paragraphs: [
          'Quantum shell periodicity organizes elemental electronegativity and bond preference. Three-dimensional stereochemistry and hydrogen-bonding networks determine melting points, catalytic pockets, and pharmacological selectivity.',
        ],
      },
    ],
    references: [
      {
        authors: 'Pauling, L.',
        year: '1939',
        title: 'The Nature of the Chemical Bond',
        publication: 'Cornell University Press',
      },
    ],
  },

  // ================= PSYCHOLOGY (Lateral Temporal & Limbic Lobes) =================
  {
    slug: 'human-behavior',
    title: 'Human Behavior',
    subtitle: 'Interaction of habit, incentive, context, and social signaling',
    domain: 'psychology',
    regionLabel: 'Right lateral temporal lobe',
    era: '20th century empirical study',
    yearNumeric: 1957,
    summary:
      'Examines how observable actions arise from environmental cues, reinforcement histories, cultural norms, and social feedback loops across individual and group settings.',
    tags: ['habits', 'social-norms', 'reinforcement', 'context'],
    formation: 'limbic-ring',
    motif: 'behavior-field',
    brainPos: [0.35, -0.35, 2.45],
    connections: ['decision-making', 'cognitive-science', 'robotics', 'biology', 'ethics'],
    sections: [
      {
        id: 'environment-and-action',
        heading: 'Context shapes choice architecture',
        paragraphs: [
          'Behavioral studies repeatedly show that friction, defaults, social proof, and immediate feedback exert stronger leverage over repeated actions than abstract intentions alone.',
        ],
      },
    ],
    references: [
      {
        authors: 'Festinger, L.',
        year: '1957',
        title: 'A Theory of Cognitive Dissonance',
        publication: 'Stanford University Press',
      },
    ],
  },
  {
    slug: 'cognitive-science',
    title: 'Cognitive Science',
    subtitle: 'Interdisciplinary study of perception, attention, language, and mind',
    domain: 'psychology',
    regionLabel: 'Left anterior temporal lobe',
    era: '1956 cognitive turn',
    yearNumeric: 1956,
    summary:
      'Unites psychology, neuroscience, linguistics, philosophy, and computation to model how brains filter sensory input into structured concepts, attention, and language.',
    tags: ['perception', 'attention', 'representation', 'neuroscience'],
    formation: 'limbic-ring',
    motif: 'cognitive-lens',
    brainPos: [1.1, 0.02, -2.28],
    connections: ['artificial-intelligence', 'memory', 'human-behavior', 'biology', 'visual-composition', 'epistemology'],
    featured: true,
    sections: [
      {
        id: 'predictive-perception',
        heading: 'Constructing perception from partial signals',
        paragraphs: [
          'Rather than recording raw pixel snapshots, perceptual systems combine bottom-up sensory streams with top-down priors, allocating scarce attentional bandwidth toward anomalies and task-relevant structure.',
        ],
        marginalia:
          'George Miller 1956 paper on working-memory capacity limits helped inaugurate information-processing approaches to mind.',
      },
    ],
    references: [
      {
        authors: 'Miller, G. A.',
        year: '1956',
        title: 'The Magical Number Seven, Plus or Minus Two',
        publication: 'Psychological Review, 63, 81',
      },
    ],
  },
  {
    slug: 'memory',
    title: 'Memory',
    subtitle: 'Dynamic encoding, consolidation, retrieval, and reconstruction over time',
    domain: 'psychology',
    regionLabel: 'Left hippocampal cortex',
    era: '1885 Ebbinghaus curve to present',
    yearNumeric: 1885,
    summary:
      'Memory behaves less like a fixed video archive than a living index: working buffers hold transient state while episodic and semantic traces reconsolidate with every recall.',
    tags: ['encoding', 'consolidation', 'recall', 'plasticity'],
    formation: 'limbic-ring',
    motif: 'memory-stack',
    brainPos: [-0.72, -0.5, -2.12],
    connections: ['cognitive-science', 'computer-science', 'biology', 'decision-making', 'writing-and-archives'],
    sections: [
      {
        id: 'forgetting-and-spacing',
        heading: 'Forgetting curves and spaced retrieval',
        paragraphs: [
          'Hermann Ebbinghaus mapped exponential retention decay in 1885 and demonstrated that distributed practice dramatically lowers forgetting slope compared to massed repetition.',
          'Active retrieval reshapes neural pathways, turning recall itself into one of the strongest consolidation signals.',
        ],
      },
    ],
    references: [
      {
        authors: 'Ebbinghaus, H.',
        year: '1885',
        title: 'Uber das Gedachtnis',
        publication: 'Duncker & Humblot',
      },
    ],
  },
  {
    slug: 'decision-making',
    title: 'Decision Making',
    subtitle: 'Judgment under risk, uncertainty, time horizons, and cognitive bounds',
    domain: 'psychology',
    regionLabel: 'Right orbito-temporal cortex',
    era: '1979 Prospect Theory',
    yearNumeric: 1979,
    summary:
      'Contrasts normative expected-utility axioms with empirical human judgment: loss aversion, framing sensitivity, heuristics, and bounded rationality under finite time.',
    tags: ['heuristics', 'risk', 'uncertainty', 'bounded-rationality'],
    formation: 'limbic-ring',
    motif: 'decision-branch',
    brainPos: [1.48, -0.4, 1.92],
    connections: ['human-behavior', 'machine-learning', 'memory', 'cognitive-science', 'ethics'],
    sections: [
      {
        id: 'prospect-asymmetry',
        heading: 'Reference dependence and loss asymmetry',
        paragraphs: [
          'Daniel Kahneman and Amos Tversky documented that people evaluate gains and losses relative to a reference point rather than total wealth, weighing equivalent losses roughly twice as heavily as gains.',
        ],
      },
    ],
    references: [
      {
        authors: 'Kahneman, D. & Tversky, A.',
        year: '1979',
        title: 'Prospect Theory: An Analysis of Decision under Risk',
        publication: 'Econometrica, 47, 263',
      },
    ],
  },

  // ================= MATHEMATICS (Posterior Parietal / Intraparietal Bridge) =================
  {
    slug: 'information-theory',
    title: 'Information Theory',
    subtitle: 'Quantifying uncertainty, redundancy, and reliable transmission over noisy channels',
    domain: 'mathematics',
    regionLabel: 'Left posterior parietal sulcus',
    era: '1948 Bell Labs',
    yearNumeric: 1948,
    summary:
      'Measures information not by meaning but by surprise and reduction of uncertainty, establishing hard limits for lossless compression and error-corrected communication.',
    tags: ['entropy', 'compression', 'channel-capacity', 'probability'],
    formation: 'geodesic-poly',
    motif: 'entropy-curve',
    brainPos: [-2.05, 1.96, -1.48],
    connections: ['computer-science', 'machine-learning', 'physics', 'writing-and-archives'],
    sections: [
      {
        id: 'shannon-entropy',
        heading: 'Entropy and channel capacity',
        paragraphs: [
          'Claude Shannon demonstrated that the average number of bits needed to encode events from a probability distribution equals its entropy H, regardless of the specific medium carrying the signal.',
          'His noisy-channel coding theorem proved that virtually error-free transmission remains possible below channel capacity C through redundant coding.',
        ],
        equation: {
          expression: 'H(X) = -sum p(x) log2 p(x)',
          caption: 'Shannon entropy in bits for a discrete random variable X with probabilities p(x).',
        },
      },
    ],
    references: [
      {
        authors: 'Shannon, C. E.',
        year: '1948',
        title: 'A Mathematical Theory of Communication',
        publication: 'Bell System Technical Journal, 27, 379',
      },
      {
        authors: 'Cover, T. M. & Thomas, J. A.',
        year: '2006',
        title: 'Elements of Information Theory (2nd ed.)',
        publication: 'Wiley-Interscience',
      },
    ],
  },
  {
    slug: 'topology',
    title: 'Topology',
    subtitle: 'Properties of spaces preserved under continuous stretching and bending',
    domain: 'mathematics',
    regionLabel: 'Right posterior parietal sulcus',
    era: '1736 Konigsberg to present',
    yearNumeric: 1895,
    summary:
      'Abstracts away rigid distance and angles to classify shapes by connectedness, holes, boundaries, and invariance across continuous deformation.',
    tags: ['manifolds', 'invariance', 'homotopy', 'geometry'],
    formation: 'geodesic-poly',
    motif: 'topology-torus',
    brainPos: [-2.2, 1.85, 1.52],
    connections: ['physics', 'visual-composition', 'generative-aesthetics', 'information-theory'],
    sections: [
      {
        id: 'invariants',
        heading: 'Euler characteristic and manifolds',
        paragraphs: [
          'Starting from Leonhard Euler solving the Seven Bridges of Konigsberg, topology evolved from graphs into classification of surfaces and higher-dimensional manifolds.',
          'Algebraic invariants such as Betti numbers and fundamental groups turn spatial connectivity into computable structure used across data analysis and field theory.',
        ],
        equation: {
          expression: 'V - E + F = 2',
          caption: 'Euler polyhedron formula linking vertices V, edges E, and faces F on a sphere.',
        },
      },
    ],
    references: [
      {
        authors: 'Euler, L.',
        year: '1736',
        title: 'Solutio problematis ad geometriam situs pertinentis',
        publication: 'Commentarii Academiae Scientiarum Petropolitanae, 8, 128',
      },
      {
        authors: 'Hatcher, A.',
        year: '2002',
        title: 'Algebraic Topology',
        publication: 'Cambridge University Press',
      },
    ],
  },

  // ================= PHILOSOPHY (Medial Prefrontal & Corpus Callosum Axis) =================
  {
    slug: 'epistemology',
    title: 'Epistemology',
    subtitle: 'Examining what distinguishes justified knowledge from opinion and error',
    domain: 'philosophy',
    regionLabel: 'Anterior corpus callosum',
    era: 'Classical to contemporary',
    yearNumeric: 1963,
    summary:
      'Investigates sources of belief, conditions for justification, fallibilism, and how evidence updates confidence across perception, testimony, and scientific inquiry.',
    tags: ['knowledge', 'justification', 'falsification', 'evidence'],
    formation: 'callosum-arch',
    motif: 'epistemology-venn',
    brainPos: [0.85, 1.0, 0.42],
    connections: ['cognitive-science', 'artificial-intelligence', 'scientific-revolutions', 'ethics'],
    featured: true,
    sections: [
      {
        id: 'justification-and-error',
        heading: 'Belief, truth, and falsifiability',
        paragraphs: [
          'Edmund Gettier demonstrated in 1963 that justified true belief can still arise by luck, prompting decades of work on reliability, causal grounding, and epistemic virtue.',
          'In empirical science, Karl Popper framed progress around testable conjectures exposed to potential refutation rather than mere accumulation of confirming instances.',
        ],
      },
    ],
    references: [
      {
        authors: 'Gettier, E. L.',
        year: '1963',
        title: 'Is Justified True Belief Knowledge?',
        publication: 'Analysis, 23, 121',
      },
      {
        authors: 'Popper, K.',
        year: '1959',
        title: 'The Logic of Scientific Discovery',
        publication: 'Hutchinson',
      },
    ],
  },
  {
    slug: 'ethics',
    title: 'Ethics',
    subtitle: 'Reasoning about obligation, consequence, fairness, and moral character',
    domain: 'philosophy',
    regionLabel: 'Central corpus callosum',
    era: 'Classical virtue to modern theory',
    yearNumeric: 1971,
    summary:
      'Compares deontological duties, consequentialist outcomes, virtue traditions, and institutional justice frameworks to guide choices affecting other beings.',
    tags: ['justice', 'duty', 'consequences', 'responsibility'],
    formation: 'callosum-arch',
    motif: 'ethics-balance',
    brainPos: [-0.38, 0.86, -0.45],
    connections: ['decision-making', 'human-behavior', 'robotics', 'epistemology'],
    sections: [
      {
        id: 'frameworks',
        heading: 'Rules, outcomes, and impartiality',
        paragraphs: [
          'Normative theories diverge over whether moral worth rests in universal duties, aggregated well-being, or cultivated dispositions, often exposing trade-offs in medicine, law, and automated systems.',
          'John Rawls proposed evaluating social institutions behind a veil of ignorance where decision-makers do not know their own position within the resulting order.',
        ],
      },
    ],
    references: [
      {
        authors: 'Rawls, J.',
        year: '1971',
        title: 'A Theory of Justice',
        publication: 'Harvard University Press',
      },
      {
        authors: 'Kant, I.',
        year: '1785',
        title: 'Groundwork of the Metaphysics of Morals',
        publication: 'Hartknoch',
      },
    ],
  },

  // ================= ART (Right Occipito-Temporal / Visual Cortex) =================
  {
    slug: 'visual-composition',
    title: 'Visual Composition',
    subtitle: 'Organizing proportion, color interaction, light, and spatial tension',
    domain: 'art',
    regionLabel: 'Right lateral visual cortex',
    era: 'Renaissance perspective to present',
    yearNumeric: 1963,
    summary:
      'Studies how relative contrast, negative space, visual weight, and chromatic adjacency govern eye movement and emotional tone before literal interpretation begins.',
    tags: ['color', 'proportion', 'perception', 'space'],
    formation: 'ribbon-spline',
    motif: 'composition-ratio',
    brainPos: [-3.25, 0.58, 1.72],
    connections: ['cognitive-science', 'topology', 'generative-aesthetics'],
    sections: [
      {
        id: 'relative-color',
        heading: 'Interaction over isolation',
        paragraphs: [
          'Josef Albers showed through systematic studio exercises that the same physical pigment shifts dramatically in perceived hue, brightness, and temperature depending on its surrounding ground.',
          'Spatial hierarchy emerges from asymmetric balance, edge contrast, and deliberate pauses that let primary forms read cleanly across viewing distances.',
        ],
      },
    ],
    references: [
      {
        authors: 'Albers, J.',
        year: '1963',
        title: 'Interaction of Color',
        publication: 'Yale University Press',
      },
      {
        authors: 'Gombrich, E. H.',
        year: '1960',
        title: 'Art and Illusion',
        publication: 'Phaidon Press',
      },
    ],
  },
  {
    slug: 'generative-aesthetics',
    title: 'Generative Aesthetics',
    subtitle: 'Authorship through rules, procedural systems, constraint, and emergence',
    domain: 'art',
    regionLabel: 'Right infero-occipital lobe',
    era: '1960s algorithmic art to present',
    yearNumeric: 2003,
    summary:
      'Explores how artists encode formal grammars, randomness, symmetry, and iterative feedback so surprising visual or sonic structures emerge beyond single manual strokes.',
    tags: ['procedural', 'emergence', 'symmetry', 'systems'],
    formation: 'ribbon-spline',
    motif: 'generative-wave',
    brainPos: [-2.68, -0.22, 1.28],
    connections: ['computer-science', 'topology', 'visual-composition', 'information-theory'],
    sections: [
      {
        id: 'order-and-surprise',
        heading: 'Balancing order and complexity',
        paragraphs: [
          'Both strict regularity and pure noise fatigue perception quickly. Compelling rule-based forms inhabit the band between predictability and variation, where structure remains legible while details stay alive.',
        ],
      },
    ],
    references: [
      {
        authors: 'Galanter, P.',
        year: '2003',
        title: 'What is Generative Art? Complexity Theory as a Context for Art Theory',
        publication: 'GA2003 Generative Art Conference',
      },
      {
        authors: 'Arnheim, R.',
        year: '1954',
        title: 'Art and Visual Perception',
        publication: 'University of California Press',
      },
    ],
  },

  // ================= HISTORY (Occipital Pole & Cerebellar Memory Root) =================
  {
    slug: 'writing-and-archives',
    title: 'Writing and Archives',
    subtitle: 'Externalizing human memory from clay tablets and codices to movable type',
    domain: 'history',
    regionLabel: 'Left occipital cortex',
    era: '3200 BCE Uruk to present',
    yearNumeric: 1450,
    summary:
      'Traces how material recording media reshape administration, authorship, preservation, and the speed at which societies revise inherited claims.',
    tags: ['literacy', 'print', 'preservation', 'institutions'],
    formation: 'memory-strata',
    motif: 'archive-strata',
    brainPos: [-3.42, 0.48, -1.32],
    connections: ['memory', 'information-theory', 'scientific-revolutions'],
    sections: [
      {
        id: 'external-memory',
        heading: 'Media reshape cognition and culture',
        paragraphs: [
          'Transitioning from oral transmission to durable script decoupled thought from living presence, enabling exact comparison of distant texts, legal contracts, and astronomical logs across centuries.',
          'Movable type accelerated cross-referencing and error correction by allowing dispersed scholars to inspect identical editions and publish revisions rapidly.',
        ],
      },
    ],
    references: [
      {
        authors: 'Ong, W. J.',
        year: '1982',
        title: 'Orality and Literacy',
        publication: 'Methuen',
      },
      {
        authors: 'Eisenstein, E. L.',
        year: '1979',
        title: 'The Printing Press as an Agent of Change',
        publication: 'Cambridge University Press',
      },
    ],
  },
  {
    slug: 'scientific-revolutions',
    title: 'Scientific Revolutions',
    subtitle: 'How shared explanatory frameworks fracture, compete, and reorganize over time',
    domain: 'history',
    regionLabel: 'Cerebellar memory root',
    era: '1543 Copernican turn to present',
    yearNumeric: 1962,
    summary:
      'Examines historical shifts in instrumentation, experimental trust, and core conceptual paradigms that redefine which questions count as soluble and scientific.',
    tags: ['paradigms', 'history-of-science', 'instruments', 'trust'],
    formation: 'memory-strata',
    motif: 'paradigm-arc',
    brainPos: [-2.28, -1.35, -0.78],
    connections: ['epistemology', 'astronomy', 'writing-and-archives', 'physics'],
    sections: [
      {
        id: 'paradigms',
        heading: 'Anomalies and reorganization',
        paragraphs: [
          'Thomas Kuhn described periods of cumulative problem-solving within shared assumptions interrupted by crises when persistent anomalies resist patchwork repair.',
          'New instruments such as telescopes, cloud chambers, and interferometers repeatedly shifted authority from commentary to reproducible measurement.',
        ],
      },
    ],
    references: [
      {
        authors: 'Kuhn, T. S.',
        year: '1962',
        title: 'The Structure of Scientific Revolutions',
        publication: 'University of Chicago Press',
      },
      {
        authors: 'Shapin, S.',
        year: '1996',
        title: 'The Scientific Revolution',
        publication: 'University of Chicago Press',
      },
    ],
  },
]

export function getTopicBySlug(slug: string): KnowledgeTopic | undefined {
  return TOPICS.find((item) => item.slug === slug)
}

export function getConnectedTopics(topic: KnowledgeTopic): KnowledgeTopic[] {
  return topic.connections
    .map((slug) => getTopicBySlug(slug))
    .filter((item): item is KnowledgeTopic => Boolean(item))
}

export function getAllTopicEdges(): Array<{ source: string; target: string; key: string }> {
  const seen = new Set<string>()
  const valid = new Set(TOPICS.map((t) => t.slug))
  const edges: Array<{ source: string; target: string; key: string }> = []

  for (const topic of TOPICS) {
    for (const target of topic.connections) {
      if (!valid.has(target)) continue
      const key = [topic.slug, target].sort().join('--')
      if (seen.has(key)) continue
      seen.add(key)
      edges.push({ source: topic.slug, target, key })
    }
  }
  return edges
}
