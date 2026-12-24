import { useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { DOMAIN_MAP } from '../../data/domains'
import type { FormationKind, KnowledgeTopic } from '../../data/types'
import { WebGLGuard } from '../universe3d/WebGLGuard'

function MiniFormation({ kind, accent, accentLight }: { kind: FormationKind; accent: string; accentLight: string }) {
  const ref = useRef<THREE.Group>(null)
  useFrame((_state, delta) => {
    if (ref.current) {
      ref.current.rotation.y += delta * 0.45
    }
  })

  return (
    <group ref={ref} scale={1.45}>
      {kind === 'dendrite-lattice' && (
        <>
          <mesh>
            <octahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.7} roughness={0.28} metalness={0.55} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, Math.PI / 4]}>
            <torusGeometry args={[0.38, 0.018, 10, 32]} />
            <meshBasicMaterial color={accentLight} transparent opacity={0.85} />
          </mesh>
        </>
      )}
      {kind === 'wave-shell' && (
        <>
          <mesh>
            <tetrahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.65} roughness={0.25} metalness={0.45} />
          </mesh>
          <mesh rotation={[0.55, 0.3, 0]}>
            <torusGeometry args={[0.36, 0.018, 10, 36]} />
            <meshBasicMaterial color={accentLight} />
          </mesh>
          <mesh rotation={[-0.7, 0.85, 0]}>
            <torusGeometry args={[0.28, 0.014, 10, 32]} />
            <meshBasicMaterial color={accent} transparent opacity={0.8} />
          </mesh>
        </>
      )}
      {kind === 'limbic-ring' && (
        <>
          <mesh>
            <torusGeometry args={[0.32, 0.032, 12, 36]} />
            <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.55} roughness={0.32} metalness={0.32} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.025, 10, 30]} />
            <meshStandardMaterial color={accentLight} emissive={accentLight} emissiveIntensity={0.7} roughness={0.26} metalness={0.35} />
          </mesh>
        </>
      )}
      {kind === 'geodesic-poly' && (
        <mesh>
          <icosahedronGeometry args={[0.26, 0]} />
          <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.72} roughness={0.22} metalness={0.6} wireframe />
        </mesh>
      )}
      {kind === 'callosum-arch' && (
        <>
          <mesh rotation={[0.35, 0, 0]}>
            <torusGeometry args={[0.28, 0.036, 12, 36, Math.PI * 1.45]} />
            <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.68} roughness={0.3} metalness={0.48} />
          </mesh>
          <mesh rotation={[-0.35, Math.PI, Math.PI * 0.35]}>
            <torusGeometry args={[0.28, 0.036, 12, 36, Math.PI * 1.45]} />
            <meshStandardMaterial color={accentLight} emissive={accentLight} emissiveIntensity={0.55} roughness={0.3} metalness={0.48} />
          </mesh>
        </>
      )}
      {kind === 'ribbon-spline' && (
        <mesh>
          <torusKnotGeometry args={[0.22, 0.044, 72, 12, 2, 3]} />
          <meshStandardMaterial color={accent} emissive={accentLight} emissiveIntensity={0.65} roughness={0.3} metalness={0.38} />
        </mesh>
      )}
      {kind === 'memory-strata' && (
        <>
          {[-0.18, 0, 0.18].map((yOff, i) => (
            <mesh key={i} position={[0, yOff, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.18 + (2 - i) * 0.07, 0.026, 10, 32]} />
              <meshStandardMaterial color={i === 1 ? accentLight : accent} emissive={accentLight} emissiveIntensity={0.62} roughness={0.32} metalness={0.4} />
            </mesh>
          ))}
        </>
      )}
    </group>
  )
}

export function TopicNodePreview({ topic, className = 'w-full h-[260px]' }: { topic: KnowledgeTopic; className?: string }) {
  const meta = DOMAIN_MAP[topic.domain]
  return (
    <div className={`bg-[#090F13] border border-white/10 overflow-hidden ${className}`}>
      <WebGLGuard>
        <Canvas
          dpr={[1, 1.5]}
          camera={{ position: [0, 0.75, 3.8], fov: 36 }}
          gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
          style={{ background: '#090F13' }}
        >
          <color attach="background" args={['#090F13']} />
          <ambientLight intensity={0.65} />
          <directionalLight position={[4, 5, 4]} intensity={1.4} color="#F7F3EA" />
          <directionalLight position={[-4, -2, -3]} intensity={0.6} color={meta.accentLight} />
          <MiniFormation kind={topic.formation} accent={meta.accent} accentLight={meta.accentLight} />
        </Canvas>
      </WebGLGuard>
    </div>
  )
}
