import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { DOMAIN_MAP } from '../../data/domains'
import type { FormationKind, KnowledgeTopic } from '../../data/types'

/**
 * Distinct procedural geometric-organic formation geometry for each of the 7 brain regions
 * (NO generic glowing spheres or repetitive UI cards!).
 */
function FormationGeometry({
  kind,
  color,
  emissiveColor,
  focused,
  dimmed,
}: {
  kind: FormationKind
  color: string
  emissiveColor: string
  focused: boolean
  dimmed: boolean
}) {
  const torusKnotGeo = useMemo(() => new THREE.TorusKnotGeometry(0.18, 0.032, 64, 10, 2, 3), [])
  const icosaWire = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.27, 0)), [])
  const octaWire = useMemo(() => new THREE.EdgesGeometry(new THREE.OctahedronGeometry(0.25, 0)), [])

  const matOpacity = dimmed ? 0.25 : focused ? 1 : 0.9
  const emissiveIntensity = focused ? 1.55 : dimmed ? 0.1 : 0.55

  switch (kind) {
    case 'dendrite-lattice':
      // Technology: structured nested hexagonal/octahedral crystalline processor node
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.28} metalness={0.55} transparent opacity={matOpacity} />
          </mesh>
          <lineSegments geometry={octaWire}>
            <lineBasicMaterial color={emissiveColor} transparent opacity={dimmed ? 0.18 : 0.85} />
          </lineSegments>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
            <torusGeometry args={[0.29, 0.012, 8, 28]} />
            <meshBasicMaterial color={emissiveColor} transparent opacity={dimmed ? 0.16 : 0.68} />
          </mesh>
        </group>
      )

    case 'wave-shell':
      // Science: orbital harmonic rings bracketing a crystalline tetrahedron
      return (
        <group>
          <mesh>
            <tetrahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.24} metalness={0.42} transparent opacity={matOpacity} />
          </mesh>
          <mesh rotation={[0.55, 0.3, 0]}>
            <torusGeometry args={[0.28, 0.014, 10, 36]} />
            <meshBasicMaterial color={emissiveColor} transparent opacity={dimmed ? 0.16 : 0.8} />
          </mesh>
          <mesh rotation={[-0.75, 0.9, 0]}>
            <torusGeometry args={[0.22, 0.01, 8, 32]} />
            <meshBasicMaterial color={color} transparent opacity={dimmed ? 0.14 : 0.65} />
          </mesh>
        </group>
      )

    case 'limbic-ring':
      // Psychology: concentric perceptual aperture rings framing a suspended core
      return (
        <group>
          <mesh>
            <torusGeometry args={[0.24, 0.022, 12, 36]} />
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity * 0.85} roughness={0.35} metalness={0.25} transparent opacity={matOpacity} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.15, 0.018, 10, 28]} />
            <meshStandardMaterial color={emissiveColor} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.25} metalness={0.35} transparent opacity={matOpacity} />
          </mesh>
          <mesh>
            <dodecahedronGeometry args={[0.085, 0]} />
            <meshBasicMaterial color="#F7F3EA" transparent opacity={dimmed ? 0.2 : 0.9} />
          </mesh>
        </group>
      )

    case 'geodesic-poly':
      // Mathematics: crisp dual icosahedral lattice with internal edge wire
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.14, 0]} />
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.22} metalness={0.62} transparent opacity={matOpacity} />
          </mesh>
          <lineSegments geometry={icosaWire}>
            <lineBasicMaterial color={emissiveColor} transparent opacity={dimmed ? 0.18 : 0.92} />
          </lineSegments>
        </group>
      )

    case 'callosum-arch':
      // Philosophy: twin twisted callosal arches interlocking at midline
      return (
        <group>
          <mesh rotation={[0.4, 0, 0]}>
            <torusGeometry args={[0.21, 0.026, 12, 36, Math.PI * 1.45]} />
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.3} metalness={0.5} transparent opacity={matOpacity} />
          </mesh>
          <mesh rotation={[-0.4, Math.PI, Math.PI * 0.35]}>
            <torusGeometry args={[0.21, 0.026, 12, 36, Math.PI * 1.45]} />
            <meshStandardMaterial color={emissiveColor} emissive={emissiveColor} emissiveIntensity={emissiveIntensity * 0.8} roughness={0.3} metalness={0.5} transparent opacity={matOpacity} />
          </mesh>
        </group>
      )

    case 'ribbon-spline':
      // Art: fluid continuous trefoil ribbon sculpture
      return (
        <group>
          <mesh geometry={torusKnotGeo}>
            <meshStandardMaterial color={color} emissive={emissiveColor} emissiveIntensity={emissiveIntensity} roughness={0.32} metalness={0.36} transparent opacity={matOpacity} />
          </mesh>
        </group>
      )

    case 'memory-strata':
      // History: stratified vertical memory rings stepping upward along time axis
      return (
        <group>
          {[-0.14, 0, 0.14].map((yOff, i) => (
            <mesh key={i} position={[0, yOff, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.14 + (2 - i) * 0.05, 0.02, 10, 28]} />
              <meshStandardMaterial
                color={i === 1 ? emissiveColor : color}
                emissive={emissiveColor}
                emissiveIntensity={emissiveIntensity * (i === 1 ? 1.1 : 0.65)}
                roughness={0.32}
                metalness={0.38}
                transparent
                opacity={matOpacity}
              />
            </mesh>
          ))}
        </group>
      )
  }
}

export function KnowledgeNodeFormation({
  topic,
  selected,
  related,
  hovered,
  aiHighlighted,
  dimmed,
  showLabel,
  reducedMotion,
  onSelect,
  onHover,
}: {
  topic: KnowledgeTopic
  selected: boolean
  related: boolean
  hovered: boolean
  aiHighlighted: boolean
  dimmed: boolean
  showLabel: boolean
  reducedMotion: boolean
  onSelect: (slug: string) => void
  onHover: (slug: string | null) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const haloRef = useRef<THREE.Mesh>(null)
  const meta = DOMAIN_MAP[topic.domain]
  const active = selected || hovered || aiHighlighted

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const targetScale = selected ? 1.38 : hovered ? 1.24 : aiHighlighted ? 1.18 : related ? 1.08 : 0.88
    const cur = groupRef.current.scale.x
    const next = cur + (targetScale - cur) * Math.min(1, delta * 8)
    groupRef.current.scale.setScalar(next)

    if (!reducedMotion) {
      groupRef.current.rotation.y += delta * (selected ? 0.55 : related ? 0.25 : 0.14)
      groupRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5 + topic.brainPos[0]) * 0.12
    }
    if (haloRef.current && (selected || aiHighlighted)) {
      const pulse = reducedMotion ? 1.0 : 1 + Math.sin(state.clock.elapsedTime * 2.6) * 0.12
      haloRef.current.scale.setScalar(pulse)
      haloRef.current.rotation.z += reducedMotion ? 0 : delta * 0.45
    }
  })

  return (
    <group position={topic.brainPos}>
      {/* Generous invisible hit sphere for effortless raycasting in 3D space */}
      <mesh
        onClick={(e) => {
          e.stopPropagation()
          onSelect(topic.slug)
        }}
        onPointerOver={(e) => {
          e.stopPropagation()
          onHover(topic.slug)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={(e) => {
          e.stopPropagation()
          onHover(null)
          document.body.style.cursor = ''
        }}
      >
        <sphereGeometry args={[0.42, 10, 10]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      <group ref={groupRef}>
        <FormationGeometry
          kind={topic.formation}
          color={meta.accent}
          emissiveColor={meta.accentLight}
          focused={active || related}
          dimmed={dimmed}
        />
      </group>

      {(selected || aiHighlighted) && (
        <mesh ref={haloRef} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.46, 0.51, 36]} />
          <meshBasicMaterial
            color={selected ? '#F7D59C' : meta.accentLight}
            side={THREE.DoubleSide}
            transparent
            opacity={0.78}
            depthWrite={false}
          />
        </mesh>
      )}

      {showLabel && (
        <Html
          position={[0, selected ? 0.68 : 0.52, 0]}
          center
          zIndexRange={[10, 0]}
          style={{ pointerEvents: 'none', userSelect: 'none' }}
        >
          <div
            className="whitespace-nowrap px-2 py-0.5 font-display text-[11px] tracking-[0.02em] border"
            style={{
              backgroundColor: selected ? 'rgba(13, 20, 25, 0.94)' : 'rgba(9, 14, 18, 0.78)',
              borderColor: selected ? meta.accentLight : 'rgba(237, 234, 225, 0.2)',
              color: selected ? '#F7F3EA' : '#DDE0D8',
            }}
          >
            {topic.title}
          </div>
        </Html>
      )}
    </group>
  )
}
