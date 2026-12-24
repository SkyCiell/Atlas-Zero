import type { SpecimenMotif } from '../../data/types'
import { cn } from '../../lib/cn'

const MOTIF_CAPTIONS: Record<SpecimenMotif, string> = {
  'ai-layers': 'Hierarchical feature depth: input to representation',
  'ml-contour': 'Objective contours L(theta) with gradient descent path',
  'robotics-joint': 'Two-link planar manipulator: (theta1, theta2) -> (x, y)',
  'cs-lattice': 'Finite state lattice and discrete transition table',
  'astronomy-orbit': 'Keplerian elliptical orbit around focal mass',
  'physics-wave': 'Standing wave amplitude superposition A sin(kx)',
  'biology-helix': 'Antiparallel base-pair ladder along helical axis',
  'chemistry-bond': 'Tetrahedral sp3 valence angle (~109.5 deg)',
  'behavior-field': 'Reinforcement shells around behavioral cue',
  'cognitive-lens': 'Nested attentional filters narrowing sensory load',
  'memory-stack': 'Ebbinghaus retention decay R(t) across recall intervals',
  'decision-branch': 'Prospect asymmetry: loss slope vs gain slope',
  'epistemology-venn': 'Belief, truth, and justification overlap with Gettier gap',
  'ethics-balance': 'Impartial weighing of duty, consequence, and fairness',
  'entropy-curve': 'Binary Shannon entropy H(p) peaking at p = 0.5',
  'topology-torus': 'Homeomorphic surface invariance under continuous bending',
  'composition-ratio': 'Asymmetric proportion and chromatic adjacency frame',
  'generative-wave': 'Interference curve born from simple harmonic rules',
  'archive-strata': 'Stratified media transitions from clay to movable type',
  'paradigm-arc': 'Cumulative problem solving punctuated by anomaly shifts',
}

function drawMotif(motif: SpecimenMotif) {
  const fg = '#ECE8DF'
  const muted = '#8F9BA1'
  const copper = '#D97A54'
  const teal = '#5AB8A4'
  const mono = { fontFamily: 'IBM Plex Mono, monospace', fontSize: '9', fill: muted }

  switch (motif) {
    case 'ai-layers':
      return (
        <>
          {['input', 'hidden 1', 'hidden 2', 'output'].map((lbl, i) => {
            const y = 52 + i * 38
            const w = 196 - i * 32
            return (
              <g key={lbl}>
                <rect x={188 - w / 2} y={y} width={w} height="15" fill={i === 2 ? copper : i === 0 ? fg : '#1A242B'} stroke={fg} strokeOpacity="0.6" strokeWidth="1" />
                <text x={298} y={y + 11} {...mono}>{lbl}</text>
              </g>
            )
          })}
          <line x1="142" y1="52" x2="142" y2="181" stroke={copper} strokeWidth="0.9" strokeDasharray="3 4" />
          <line x1="234" y1="52" x2="234" y2="181" stroke={fg} strokeOpacity="0.45" strokeWidth="0.9" strokeDasharray="3 4" />
        </>
      )
    case 'ml-contour':
      return (
        <>
          {[22, 44, 68, 92].map((r, i) => (
            <ellipse key={r} cx="200" cy="116" rx={r * 1.4} ry={r * 0.7} fill="none" stroke={i === 1 ? copper : muted} strokeOpacity={i === 1 ? 0.9 : 0.45} strokeWidth={i === 1 ? 1.4 : 0.85} />
          ))}
          <path d="M84,64 Q142,88 164,108 T200,116" fill="none" stroke={fg} strokeWidth="1.7" />
          <circle cx="200" cy="116" r="4.5" fill={copper} />
          <text x="208" y="119" {...mono}>min L</text>
          <text x="72" y="56" {...mono}>theta_0</text>
        </>
      )
    case 'robotics-joint':
      return (
        <>
          <circle cx="136" cy="164" r="22" fill="none" stroke={muted} strokeOpacity="0.55" strokeWidth="0.9" strokeDasharray="3 3" />
          <line x1="136" y1="164" x2="208" y2="86" stroke={fg} strokeWidth="2.4" />
          <line x1="208" y1="86" x2="294" y2="112" stroke={copper} strokeWidth="2.1" />
          <circle cx="208" cy="86" r="6.5" fill="#0F171C" stroke={fg} strokeWidth="1.4" />
          <rect x="288" y="103" width="14" height="18" fill={fg} />
          <text x="114" y="196" {...mono}>theta1</text>
          <text x="200" y="72" {...mono}>theta2</text>
          <text x="308" y="115" {...mono}>(x,y)</text>
        </>
      )
    case 'cs-lattice':
      return (
        <>
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3, 4].map((col) => {
              const active = (row + col) % 3 === 0
              const accent = (row + col) % 5 === 0
              return (
                <rect key={`${row}-${col}`} x={108 + col * 38} y={48 + row * 34} width="26" height="22" fill={accent ? copper : active ? teal : '#152026'} fillOpacity={accent || active ? 0.85 : 1} stroke={fg} strokeOpacity="0.22" strokeWidth="0.9" />
              )
            }),
          )}
          <text x="108" y="196" {...mono}>q_0</text>
          <text x="260" y="196" {...mono}>q_n</text>
        </>
      )
    case 'astronomy-orbit':
      return (
        <>
          <ellipse cx="200" cy="116" rx="112" ry="38" transform="rotate(-14 200 116)" fill="none" stroke={teal} strokeWidth="1.35" />
          <line x1="90" y1="144" x2="310" y2="88" stroke={muted} strokeOpacity="0.45" strokeWidth="0.8" strokeDasharray="3 4" />
          <circle cx="158" cy="126" r="9" fill={fg} />
          <circle cx="294" cy="92" r="4.5" fill={copper} />
          <text x="148" y="150" {...mono}>focus</text>
          <text x="292" y="80" {...mono}>aphelion</text>
        </>
      )
    case 'physics-wave':
      return (
        <>
          <line x1="48" y1="114" x2="352" y2="114" stroke={muted} strokeOpacity="0.35" strokeWidth="0.9" />
          {Array.from({ length: 19 }, (_, i) => {
            const x = 56 + i * 16
            const h = Math.sin((i / 18) * Math.PI * 3) * 62
            return <line key={i} x1={x} y1={114 - h} x2={x} y2={114 + h} stroke={i % 3 === 0 ? teal : fg} strokeOpacity={i % 3 === 0 ? 1 : 0.72} strokeWidth="2" />
          })}
          <text x="52" y="196" {...mono}>x = 0</text>
          <text x="314" y="196" {...mono}>3 pi</text>
        </>
      )
    case 'biology-helix':
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = 68 + i * 24
            const dy = Math.sin(i * 0.72) * 50
            return (
              <g key={i}>
                <line x1={x} y1={114 - dy} x2={x} y2={114 + dy} stroke={muted} strokeOpacity="0.45" strokeWidth="0.9" />
                <circle cx={x} cy={114 - dy} r="4" fill={teal} />
                <circle cx={x} cy={114 + dy} r="4" fill={copper} />
              </g>
            )
          })}
          <text x="64" y="196" {...mono}>5&apos; to 3&apos;</text>
          <text x="298" y="196" {...mono}>3&apos; to 5&apos;</text>
        </>
      )
    case 'chemistry-bond':
      return (
        <>
          <line x1="200" y1="54" x2="128" y2="160" stroke={fg} strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="200" y1="54" x2="272" y2="160" stroke={fg} strokeOpacity="0.7" strokeWidth="1.4" />
          <line x1="128" y1="160" x2="272" y2="160" stroke={muted} strokeOpacity="0.5" strokeWidth="0.9" />
          <line x1="200" y1="54" x2="200" y2="132" stroke={teal} strokeWidth="1.1" strokeDasharray="3 3" />
          {[[200, 54], [128, 160], [272, 160], [200, 132]].map(([x, y], idx) => (
            <circle key={idx} cx={x} cy={y} r="7" fill={idx === 0 ? copper : teal} />
          ))}
          <text x="212" y="114" {...mono}>109.5 deg</text>
        </>
      )
    case 'behavior-field':
      return (
        <>
          {[36, 62, 88].map((r, i) => (
            <path key={r} d={`M${200 - r},166 A${r},${r} 0 0,1 ${200 + r},166`} fill="none" stroke={i === 2 ? '#D8C39E' : muted} strokeOpacity={i === 2 ? 0.9 : 0.45} strokeWidth={i === 2 ? 1.5 : 0.9} />
          ))}
          <rect x="195" y="132" width="10" height="34" fill={copper} />
          <text x="184" y="188" {...mono}>cue</text>
          <text x="296" y="164" {...mono}>context</text>
        </>
      )
    case 'cognitive-lens':
      return (
        <>
          {['sensory', '', 'attention', '', 'concept'].map((lbl, i) => {
            const w = 236 - i * 40
            const h = 160 - i * 26
            return (
              <g key={i}>
                <rect x={200 - w / 2} y={110 - h / 2} width={w} height={h} fill="none" stroke={i === 4 ? '#D8C39E' : i === 0 ? fg : muted} strokeOpacity={i === 0 || i === 4 ? 0.85 : 0.45} strokeWidth={i === 0 || i === 4 ? 1.5 : 0.85} />
                {lbl && <text x={200 - w / 2 + 8} y={110 - h / 2 + 13} {...mono}>{lbl}</text>}
              </g>
            )
          })}
        </>
      )
    case 'memory-stack':
      return (
        <>
          <line x1="68" y1="168" x2="334" y2="168" stroke={fg} strokeOpacity="0.55" strokeWidth="1" />
          <line x1="68" y1="48" x2="68" y2="168" stroke={fg} strokeOpacity="0.55" strokeWidth="1" />
          <path d="M68,54 Q108,136 184,154 T330,164" fill="none" stroke={fg} strokeWidth="1.7" />
          <path d="M68,54 Q138,88 220,118 T330,142" fill="none" stroke="#D8C39E" strokeWidth="1.6" strokeDasharray="4 3" />
          <text x="58" y="56" textAnchor="end" {...mono}>1.0</text>
          <text x="292" y="132" {...mono}>spaced</text>
          <text x="266" y="159" {...mono}>single</text>
          <text x="196" y="188" textAnchor="middle" {...mono}>elapsed time t</text>
        </>
      )
    case 'decision-branch':
      return (
        <>
          <line x1="64" y1="114" x2="336" y2="114" stroke={muted} strokeOpacity="0.45" strokeWidth="0.9" />
          <line x1="200" y1="42" x2="200" y2="184" stroke={muted} strokeOpacity="0.45" strokeWidth="0.9" />
          <path d="M84,174 Q146,162 200,114 Q250,82 320,76" fill="none" stroke="#D8C39E" strokeWidth="2" />
          <text x="272" y="68" {...mono}>gains (+v)</text>
          <text x="84" y="186" {...mono}>losses (-2v)</text>
        </>
      )
    case 'epistemology-venn':
      return (
        <>
          <circle cx="170" cy="112" r="56" fill="none" stroke="#CBB078" strokeWidth="1.4" />
          <circle cx="230" cy="112" r="56" fill="none" stroke={fg} strokeOpacity="0.65" strokeWidth="1.2" />
          <circle cx="200" cy="112" r="14" fill="#CBB078" fillOpacity="0.28" stroke="#CBB078" strokeWidth="1.1" />
          <text x="116" y="66" {...mono}>belief</text>
          <text x="252" y="66" {...mono}>truth</text>
          <text x="172" y="190" {...mono}>justified overlap</text>
        </>
      )
    case 'ethics-balance':
      return (
        <>
          <line x1="200" y1="54" x2="200" y2="174" stroke={muted} strokeOpacity="0.6" strokeWidth="1.1" />
          <line x1="98" y1="92" x2="302" y2="76" stroke="#CBB078" strokeWidth="1.8" />
          <circle cx="98" cy="118" r="16" fill="none" stroke={fg} strokeOpacity="0.7" strokeWidth="1.2" />
          <circle cx="302" cy="102" r="16" fill="none" stroke={teal} strokeWidth="1.2" />
          <line x1="98" y1="92" x2="98" y2="102" stroke={muted} strokeWidth="0.9" />
          <line x1="302" y1="76" x2="302" y2="86" stroke={muted} strokeWidth="0.9" />
          <text x="80" y="152" {...mono}>duty</text>
          <text x="278" y="138" {...mono}>outcome</text>
        </>
      )
    case 'entropy-curve':
      return (
        <>
          <line x1="68" y1="168" x2="332" y2="168" stroke={fg} strokeOpacity="0.45" strokeWidth="1" />
          <line x1="68" y1="48" x2="68" y2="168" stroke={fg} strokeOpacity="0.45" strokeWidth="1" />
          <path d="M68,168 Q134,54 200,54 T332,168" fill="none" stroke="#7EB2C4" strokeWidth="2.1" />
          <line x1="200" y1="54" x2="200" y2="168" stroke="#7EB2C4" strokeOpacity="0.45" strokeDasharray="3 4" />
          <text x="200" y="186" textAnchor="middle" {...mono}>p = 0.5 (1 bit)</text>
          <text x="58" y="58" textAnchor="end" {...mono}>H</text>
        </>
      )
    case 'topology-torus':
      return (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <ellipse key={i} cx="200" cy="112" rx={96 - i * 11} ry={48 - i * 6} fill="none" stroke="#7EB2C4" strokeOpacity={0.85 - i * 0.14} strokeWidth="1.2" />
          ))}
          <ellipse cx="200" cy="112" rx="28" ry="12" fill="#0D1419" stroke={fg} strokeOpacity="0.65" strokeWidth="1" />
          <text x="150" y="186" {...mono}>V - E + F = 0 (torus)</text>
        </>
      )
    case 'composition-ratio':
      return (
        <>
          <rect x="74" y="42" width="252" height="140" fill="none" stroke={fg} strokeOpacity="0.35" strokeWidth="1" />
          <rect x="74" y="42" width="156" height="140" fill="#CF6E57" fillOpacity="0.22" stroke="#CF6E57" strokeWidth="1.1" />
          <line x1="230" y1="128" x2="326" y2="128" stroke={fg} strokeOpacity="0.55" strokeWidth="1" />
          <text x="152" y="116" textAnchor="middle" {...mono}>1.0</text>
          <text x="278" y="88" textAnchor="middle" {...mono}>0.618</text>
        </>
      )
    case 'generative-wave':
      return (
        <>
          {[0, 1, 2, 3].map((k) => {
            const d = Array.from({ length: 48 }, (_, i) => {
              const t = (i / 47) * Math.PI * 4
              const x = 56 + (i / 47) * 288
              const y = 112 + Math.sin(t + k * 0.55) * (36 + k * 5) * Math.cos(t * 0.25)
              return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`
            }).join(' ')
            return <path key={k} d={d} fill="none" stroke={k % 2 === 0 ? '#CF6E57' : fg} strokeOpacity={0.8 - k * 0.16} strokeWidth="1.25" />
          })}
        </>
      )
    case 'archive-strata':
      return (
        <>
          {['clay tablet', 'codex', 'movable type', 'digital index'].map((lbl, i) => {
            const y = 52 + i * 32
            return (
              <g key={lbl}>
                <line x1="72" y1={y} x2={252 - i * 16} y2={y} stroke="#8CA397" strokeWidth={3 - i * 0.35} />
                <text x={264} y={y + 3.5} {...mono}>{lbl}</text>
              </g>
            )
          })}
        </>
      )
    case 'paradigm-arc':
      return (
        <>
          <path d="M58,154 L132,126 L160,136 L248,78 L272,94 L344,54" fill="none" stroke="#8CA397" strokeWidth="1.9" />
          {[132, 248].map((cx, i) => (
            <circle key={cx} cx={cx} cy={i === 0 ? 126 : 78} r="5" fill={copper} />
          ))}
          <text x="114" y="114" {...mono}>anomaly</text>
          <text x="234" y="66" {...mono}>shift</text>
        </>
      )
  }
}

export function SpecimenPlate({
  motif,
  label,
  showDefaultCaption = false,
  className,
}: {
  motif: SpecimenMotif
  label?: string
  showDefaultCaption?: boolean
  className?: string
}) {
  const caption = label ?? (showDefaultCaption ? MOTIF_CAPTIONS[motif] : undefined)
  return (
    <figure className={cn('m-0 flex flex-col', className)}>
      <div className="bg-[#0D1419] border border-white/10 overflow-hidden">
        <svg viewBox="0 0 400 220" role="img" aria-label={MOTIF_CAPTIONS[motif]} className="w-full h-auto block">
          <rect x="0" y="0" width="400" height="220" fill="#0D1419" />
          {drawMotif(motif)}
        </svg>
      </div>
      {caption && <figcaption className="pt-2 font-mono text-[10.5px] text-stage-muted tracking-[0.02em]">{caption}</figcaption>}
    </figure>
  )
}
