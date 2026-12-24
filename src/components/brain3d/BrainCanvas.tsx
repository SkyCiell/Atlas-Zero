import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import type { BrainUniverseSceneProps } from './BrainUniverseScene'
import { BrainUniverseScene } from './BrainUniverseScene'
import { WebGLGuard } from '../universe3d/WebGLGuard'

export function BrainCanvas({
  onSwitchTo2D,
  className = 'w-full h-full',
  ...sceneProps
}: BrainUniverseSceneProps & {
  onSwitchTo2D?: () => void
  className?: string
}) {
  return (
    <WebGLGuard onSwitchTo2D={onSwitchTo2D}>
      <div className={className}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ position: [7.8, 3.6, 13.6], fov: 38, near: 0.2, far: 90 }}
          gl={{
            antialias: true,
            alpha: false,
            preserveDrawingBuffer: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          style={{ background: '#070B0E' }}
        >
          <BrainUniverseScene {...sceneProps} />
        </Canvas>
      </div>
    </WebGLGuard>
  )
}
