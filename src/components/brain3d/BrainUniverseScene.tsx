import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import * as THREE from 'three'
import { getPresetCamera } from '../../data/brainAtlas'
import { DOMAIN_MAP } from '../../data/domains'
import { TOPICS } from '../../data/topics'
import type { DomainId, NeuralViewPreset } from '../../data/types'
import {
  buildCallosumAndStemGeometry,
  buildCerebellumGeometry,
  buildCorticalContours,
  buildHemisphereGeometry,
  buildNeuralTissueAndTracts,
  buildTopicSynapticCurves,
} from './brainGeometry'
import { KnowledgeNodeFormation } from './KnowledgeNodeFormation'

const CORTEX_VERTEX = /* glsl */ `
  attribute float aFold;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying float vFold;
  void main() {
    vFold = aFold;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vPosW = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const CORTEX_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  varying vec3 vNormalW;
  varying vec3 vPosW;
  varying float vFold;

  void main() {
    vec3 V = normalize(cameraPosition - vPosW);
    float fresnel = pow(1.0 - max(0.0, dot(normalize(vNormalW), V)), 2.2);
    float gyrusLight = smoothstep(-0.24, 0.24, vFold);
    float wave = 0.92 + 0.08 * sin(uTime * 0.45 + vPosW.x * 0.65 - vPosW.y * 0.45);
    vec3 color = mix(uBaseColor * 0.72, uRimColor * 1.38, fresnel * 0.82 + gyrusLight * 0.44) * wave;
    // Regional atmospheric warmth anteriorly (+X) and mineral teal posteriorly (-X)
    float anterior = smoothstep(-4.5, 4.5, vPosW.x);
    color = mix(color * vec3(0.84, 1.0, 1.04), color * vec3(1.18, 0.94, 0.82), anterior * 0.58);
    float alpha = (0.055 + fresnel * 0.3 + gyrusLight * 0.075) * uOpacity;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.48));
  }
`

const NEURON_POINT_VERTEX = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uScale;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    vColor = color;
    float pulse = 0.72 + 0.28 * sin(uTime * 1.15 + aPhase);
    vTwinkle = pulse;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aSize * uScale * uPixelRatio * (18.0 / max(2.2, -mvPos.z)) * (0.9 + 0.2 * pulse), 1.5, 16.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

const NEURON_POINT_FRAGMENT = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vTwinkle;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float core = smoothstep(0.5, 0.0, d);
    float alpha = pow(core, 1.9) * uAlpha * vTwinkle;
    gl_FragColor = vec4(vColor * (0.9 + core * 0.45), alpha);
  }
`

const PULSE_VERTEX = /* glsl */ `
  attribute float aScale;
  uniform float uPixelRatio;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = clamp(aScale * uPixelRatio * (34.0 / max(2.5, -mvPos.z)), 2.5, 22.0);
    gl_Position = projectionMatrix * mvPos;
  }
`

const PULSE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = pow(smoothstep(0.5, 0.0, d), 2.1);
    gl_FragColor = vec4(vColor * (1.1 + glow * 0.9), glow * 0.92);
  }
`

const SCROLL_KEYFRAMES: Array<{ t: number; pos: [number, number, number]; target: [number, number, number]; fov: number }> = [
  { t: 0.0, pos: [7.6, 3.2, 14.2], target: [-0.85, 0.25, 0.0], fov: 38 },
  { t: 0.26, pos: [8.2, 2.8, 6.2], target: [2.4, 1.1, 0.3], fov: 39 },
  { t: 0.52, pos: [1.4, 8.2, 7.6], target: [-0.1, 1.85, 0.0], fov: 39 },
  { t: 0.78, pos: [-6.6, 2.2, 9.6], target: [-1.1, 0.15, 0.4], fov: 39 },
  { t: 1.0, pos: [6.4, 2.8, 14.8], target: [-0.15, 0.05, 0.0], fov: 38 },
]

function sampleScrollCamera(p: number): { pos: THREE.Vector3; target: THREE.Vector3; fov: number } {
  const clamped = Math.max(0, Math.min(1, p))
  let i = 0
  while (i < SCROLL_KEYFRAMES.length - 2 && clamped > SCROLL_KEYFRAMES[i + 1].t) i++
  const a = SCROLL_KEYFRAMES[i]
  const b = SCROLL_KEYFRAMES[i + 1]
  const localT = (clamped - a.t) / Math.max(0.0001, b.t - a.t)
  const smooth = localT * localT * (3 - 2 * localT)
  return {
    pos: new THREE.Vector3(...a.pos).lerp(new THREE.Vector3(...b.pos), smooth),
    target: new THREE.Vector3(...a.target).lerp(new THREE.Vector3(...b.target), smooth),
    fov: a.fov + (b.fov - a.fov) * smooth,
  }
}

function sampleCurvePoint(pts: THREE.Vector3[], t: number, out: THREE.Vector3): void {
  const scaled = Math.max(0, Math.min(0.9999, t)) * (pts.length - 1)
  const idx = Math.floor(scaled)
  const frac = scaled - idx
  out.copy(pts[idx]).lerp(pts[idx + 1], frac)
}

function SynapticPathLine({
  geometry,
  color,
  opacity,
}: {
  geometry: THREE.BufferGeometry
  color: string
  opacity: number
}) {
  const matRef = useRef<THREE.LineBasicMaterial | null>(null)
  const lineObj = useMemo(() => {
    const mat = new THREE.LineBasicMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.25,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const l = new THREE.Line(geometry, mat)
    l.renderOrder = 4
    return l
  }, [geometry])

  useEffect(() => {
    matRef.current = lineObj.material as THREE.LineBasicMaterial
    matRef.current.color.set(color)
    matRef.current.opacity = opacity
  }, [lineObj, color, opacity])

  useEffect(() => () => {
    (lineObj.material as THREE.Material).dispose()
  }, [lineObj])

  return <primitive object={lineObj} />
}

export interface BrainUniverseSceneProps {
  selectedSlug: string | null
  activeDomain: DomainId | 'all'
  viewPreset: NeuralViewPreset
  aiHighlightSlugs: string[]
  showLabels: boolean
  interactive: boolean
  scrollProgress?: number
  reducedMotion: boolean
  onSelectTopic: (slug: string) => void
  onOrbitInteract?: () => void
  shiftLeft?: boolean
}

export function BrainUniverseScene({
  selectedSlug,
  activeDomain,
  viewPreset,
  aiHighlightSlugs,
  showLabels,
  interactive,
  scrollProgress,
  reducedMotion,
  onSelectTopic,
  onOrbitInteract,
  shiftLeft = false,
}: BrainUniverseSceneProps) {
  const { gl } = useThree()
  const controlsRef = useRef<OrbitControlsImpl | null>(null)
  const brainGroupRef = useRef<THREE.Group>(null)
  const cortexMatLeftRef = useRef<THREE.ShaderMaterial>(null)
  const cortexMatRightRef = useRef<THREE.ShaderMaterial>(null)
  const neuronMatRef = useRef<THREE.ShaderMaterial>(null)
  const haloMatRef = useRef<THREE.ShaderMaterial>(null)
  const pulsePointsRef = useRef<THREE.Points>(null)

  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null)
  const [tabVisible, setTabVisible] = useState(true)

  // Track user-controlled vs transition camera cleanly (single camera owner per frame!)
  const transitionGoal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3; fov: number } | null>(null)
  const userDragging = useRef(false)
  const tmpVec = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden)
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  // Build procedural brain anatomy geometries once
  const geometryBundle = useMemo(() => {
    const hemiRight = buildHemisphereGeometry(1, 68, 46)
    const hemiLeft = buildHemisphereGeometry(-1, 68, 46)
    const cerebRight = buildCerebellumGeometry(1, 36, 26)
    const cerebLeft = buildCerebellumGeometry(-1, 36, 26)
    const contours = buildCorticalContours()
    const { callosumLines, stemLines } = buildCallosumAndStemGeometry()
    const { neuronPoints, haloPoints, axonalLines, ambientPulsePaths } = buildNeuralTissueAndTracts()
    const topicEdges = buildTopicSynapticCurves()
    return {
      hemiRight,
      hemiLeft,
      cerebRight,
      cerebLeft,
      contours,
      callosumLines,
      stemLines,
      neuronPoints,
      haloPoints,
      axonalLines,
      ambientPulsePaths,
      topicEdges,
    }
  }, [])

  // Clean GPU memory disposal
  useEffect(() => {
    return () => {
      geometryBundle.hemiRight.dispose()
      geometryBundle.hemiLeft.dispose()
      geometryBundle.cerebRight.dispose()
      geometryBundle.cerebLeft.dispose()
      geometryBundle.contours.dispose()
      geometryBundle.callosumLines.dispose()
      geometryBundle.stemLines.dispose()
      geometryBundle.neuronPoints.dispose()
      geometryBundle.haloPoints.dispose()
      geometryBundle.axonalLines.dispose()
      geometryBundle.topicEdges.forEach((e) => e.geometry.dispose())
    }
  }, [geometryBundle])

  // Synaptic traveling pulses buffer (ambient connectome pulses + bright active topic pathway pulses)
  const pulseCount = geometryBundle.ambientPulsePaths.length + geometryBundle.topicEdges.length * 2
  const pulseGeo = useMemo(() => {
    const positions = new Float32Array(pulseCount * 3)
    const colors = new Float32Array(pulseCount * 3)
    const scales = new Float32Array(pulseCount)
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1))
    return geo
  }, [pulseCount])

  useEffect(() => () => pulseGeo.dispose(), [pulseGeo])

  const cortexUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color('#19303B') },
      uRimColor: { value: new THREE.Color('#8BAEB5') },
      uOpacity: { value: 0.96 },
    }),
    [],
  )

  const neuronUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uScale: { value: 1.68 },
      uAlpha: { value: 0.95 },
    }),
    [gl],
  )

  const haloUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
      uScale: { value: 1.2 },
      uAlpha: { value: 0.38 },
    }),
    [gl],
  )

  const pulseUniforms = useMemo(
    () => ({
      uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
    }),
    [gl],
  )

  // Compute transition camera goal whenever preset / domain / focus topic changes
  useEffect(() => {
    if (typeof scrollProgress === 'number') return
    if (viewPreset === 'focus' && selectedSlug) {
      const topic = TOPICS.find((t) => t.slug === selectedSlug)
      if (topic) {
        const v = new THREE.Vector3(...topic.brainPos)
        const outDir = v.clone().normalize()
        if (Math.abs(outDir.z) < 0.25) outDir.z = outDir.z >= 0 ? 0.55 : -0.55
        outDir.y += 0.24
        outDir.normalize()
        const camPos = v.clone().addScaledVector(outDir, 5.4)
        transitionGoal.current = { pos: camPos, target: v, fov: 37 }
        return
      }
    }
    const presetPose = getPresetCamera(viewPreset)
    const offset = shiftLeft ? new THREE.Vector3(-1.35, 0, 0) : new THREE.Vector3(0, 0, 0)
    transitionGoal.current = {
      pos: new THREE.Vector3(...presetPose.pos).add(offset),
      target: new THREE.Vector3(...presetPose.target).add(offset),
      fov: presetPose.fov,
    }
  }, [viewPreset, selectedSlug, scrollProgress, shiftLeft])

  // Determine active neighborhood for visual pathway highlighting
  const activeSlug = hoveredSlug ?? selectedSlug
  const activeTopic = activeSlug ? TOPICS.find((t) => t.slug === activeSlug) ?? null : null
  const relatedSlugs = useMemo(() => {
    if (!activeTopic) return new Set<string>()
    return new Set([activeTopic.slug, ...activeTopic.connections])
  }, [activeTopic])

  const aiSet = useMemo(() => new Set(aiHighlightSlugs), [aiHighlightSlugs])

  // Main render/simulation loop
  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05)
    const t = tabVisible && !reducedMotion ? state.clock.elapsedTime : 0

    // Update shader uniforms smoothly
    if (cortexMatLeftRef.current) cortexMatLeftRef.current.uniforms.uTime.value = t
    if (cortexMatRightRef.current) cortexMatRightRef.current.uniforms.uTime.value = t
    if (neuronMatRef.current) neuronMatRef.current.uniforms.uTime.value = t
    if (haloMatRef.current) haloMatRef.current.uniforms.uTime.value = t * 0.6

    // Very subtle living organic breath + idle drift when viewing overview
    if (brainGroupRef.current && tabVisible && !reducedMotion) {
      const breath = 1 + Math.sin(t * 0.52) * 0.0065
      brainGroupRef.current.scale.setScalar(breath)
      if (!interactive) {
        brainGroupRef.current.rotation.y = Math.sin(t * 0.14) * 0.12
      }
    }

    // Update synaptic energy pulse points via ref geometry to satisfy React Compiler immutability rules
    const livePulseGeo = pulsePointsRef.current?.geometry
    if (livePulseGeo) {
      const posArr = livePulseGeo.attributes.position.array as Float32Array
      const colArr = livePulseGeo.attributes.color.array as Float32Array
      const scaleArr = livePulseGeo.attributes.aScale.array as Float32Array
      let idx = 0

      for (let i = 0; i < geometryBundle.ambientPulsePaths.length; i++) {
        const p = geometryBundle.ambientPulsePaths[i]
        const prog = ((t * p.speed + p.phase) % 1 + 1) % 1
        sampleCurvePoint(p.points, prog, tmpVec)
        posArr[idx * 3] = tmpVec.x
        posArr[idx * 3 + 1] = tmpVec.y
        posArr[idx * 3 + 2] = tmpVec.z
        const fade = Math.sin(prog * Math.PI)
        colArr[idx * 3] = p.color.r * fade * 0.45
        colArr[idx * 3 + 1] = p.color.g * fade * 0.45
        colArr[idx * 3 + 2] = p.color.b * fade * 0.45
        scaleArr[idx] = 0.72 * fade + 0.25
        idx++
      }

      const tmpCol = new THREE.Color()
      for (let i = 0; i < geometryBundle.topicEdges.length; i++) {
        const edge = geometryBundle.topicEdges[i]
        const isActiveEdge =
          (activeSlug && (edge.source === activeSlug || edge.target === activeSlug)) ||
          (aiSet.size > 0 && (aiSet.has(edge.source) || aiSet.has(edge.target)))
        const inDomain = activeDomain === 'all' || edge.sourceDomain === activeDomain || edge.targetDomain === activeDomain

        for (let k = 0; k < 2; k++) {
          const speed = isActiveEdge ? 0.34 : 0.12
          const prog = ((t * speed + i * 0.19 + k * 0.5) % 1 + 1) % 1
          sampleCurvePoint(edge.points, k === 1 ? 1 - prog : prog, tmpVec)
          posArr[idx * 3] = tmpVec.x
          posArr[idx * 3 + 1] = tmpVec.y
          posArr[idx * 3 + 2] = tmpVec.z
          tmpCol.set(k === 0 ? edge.colorA : edge.colorB)
          const boost = isActiveEdge ? 1.85 : inDomain ? 0.55 : 0.08
          const env = Math.sin(prog * Math.PI)
          colArr[idx * 3] = tmpCol.r * boost * env
          colArr[idx * 3 + 1] = tmpCol.g * boost * env
          colArr[idx * 3 + 2] = tmpCol.b * boost * env
          scaleArr[idx] = isActiveEdge ? 1.95 * env + 0.4 : 0.68 * env + 0.15
          idx++
        }
      }

      livePulseGeo.attributes.position.needsUpdate = true
      livePulseGeo.attributes.color.needsUpdate = true
      livePulseGeo.attributes.aScale.needsUpdate = true
    }

    // Single camera owner per frame
    const pCam = state.camera as THREE.PerspectiveCamera
    if (typeof scrollProgress === 'number') {
      const goal = sampleScrollCamera(scrollProgress)
      const k = reducedMotion ? 1 : Math.min(1, dt * 6.5)
      pCam.position.lerp(goal.pos, k)
      pCam.lookAt(goal.target)
      if (Math.abs(pCam.fov - goal.fov) > 0.05) {
        pCam.fov += (goal.fov - pCam.fov) * k
        pCam.updateProjectionMatrix()
      }
      return
    }

    if (transitionGoal.current && !userDragging.current && controlsRef.current) {
      const g = transitionGoal.current
      const k = reducedMotion ? 1 : Math.min(1, dt * 4.4)
      pCam.position.lerp(g.pos, k)
      controlsRef.current.target.lerp(g.target, k)
      if (Math.abs(pCam.fov - g.fov) > 0.05) {
        pCam.fov += (g.fov - pCam.fov) * k
        pCam.updateProjectionMatrix()
      }
      controlsRef.current.update()
      if (pCam.position.distanceTo(g.pos) < 0.04 && controlsRef.current.target.distanceTo(g.target) < 0.04) {
        transitionGoal.current = null
      }
    }
  })

  return (
    <>
      <color attach="background" args={['#070B0E']} />
      <fogExp2 attach="fog" args={['#070B0E', 0.029]} />

      <ambientLight intensity={0.48} color="#DCE7EA" />
      <directionalLight position={[9, 11, 10]} intensity={1.35} color="#F5EDE0" />
      <directionalLight position={[-10, 4, -8]} intensity={0.8} color="#8CC7BB" />
      <pointLight position={[0, 1.0, 0]} intensity={1.15} distance={10} color="#D8BE87" />

      {interactive && (
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={3.2}
          maxDistance={26}
          maxPolarAngle={Math.PI * 0.88}
          minPolarAngle={Math.PI * 0.08}
          onStart={() => {
            userDragging.current = true
            transitionGoal.current = null
            onOrbitInteract?.()
          }}
          onEnd={() => {
            userDragging.current = false
          }}
        />
      )}

      <group ref={brainGroupRef}>
        {/* Translucent Fresnel bilateral cerebral cortical shells (gyri & sulci clearly sculpted) */}
        <mesh geometry={geometryBundle.hemiRight} renderOrder={2}>
          <shaderMaterial
            ref={cortexMatRightRef}
            vertexShader={CORTEX_VERTEX}
            fragmentShader={CORTEX_FRAGMENT}
            uniforms={cortexUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.FrontSide}
          />
        </mesh>
        <mesh geometry={geometryBundle.hemiLeft} renderOrder={2}>
          <shaderMaterial
            ref={cortexMatLeftRef}
            vertexShader={CORTEX_VERTEX}
            fragmentShader={CORTEX_FRAGMENT}
            uniforms={cortexUniforms}
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Twin cerebellum lobes with horizontal folia striations */}
        <mesh geometry={geometryBundle.cerebRight} renderOrder={2}>
          <meshStandardMaterial color="#2C3E3D" emissive="#6E9285" emissiveIntensity={0.42} roughness={0.58} metalness={0.08} transparent opacity={0.42} depthWrite={false} />
        </mesh>
        <mesh geometry={geometryBundle.cerebLeft} renderOrder={2}>
          <meshStandardMaterial color="#2C3E3D" emissive="#6E9285" emissiveIntensity={0.42} roughness={0.58} metalness={0.08} transparent opacity={0.42} depthWrite={false} />
        </mesh>

        {/* Cortical gyri/sulci filament contour wire */}
        <lineSegments geometry={geometryBundle.contours} renderOrder={1}>
          <lineBasicMaterial vertexColors transparent opacity={0.28} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>

        {/* Corpus callosum commissural arch bridge between hemispheres */}
        <lineSegments geometry={geometryBundle.callosumLines} renderOrder={1}>
          <lineBasicMaterial vertexColors transparent opacity={0.42} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>

        {/* Descending brainstem & spinal neural roots dissolving downward */}
        <lineSegments geometry={geometryBundle.stemLines} renderOrder={1}>
          <lineBasicMaterial vertexColors transparent opacity={0.58} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>

        {/* Dense organic white-matter axonal tractography */}
        <lineSegments geometry={geometryBundle.axonalLines} renderOrder={1}>
          <lineBasicMaterial vertexColors transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
        </lineSegments>

        {/* 2,600+ seeded internal micro-neurons */}
        <points geometry={geometryBundle.neuronPoints} renderOrder={3}>
          <shaderMaterial
            ref={neuronMatRef}
            vertexShader={NEURON_POINT_VERTEX}
            fragmentShader={NEURON_POINT_FRAGMENT}
            uniforms={neuronUniforms}
            vertexColors
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Distant outer neural universe wisps */}
        <points geometry={geometryBundle.haloPoints} renderOrder={0}>
          <shaderMaterial
            ref={haloMatRef}
            vertexShader={NEURON_POINT_VERTEX}
            fragmentShader={NEURON_POINT_FRAGMENT}
            uniforms={haloUniforms}
            vertexColors
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* Curated topic-to-topic synaptic connection pathways */}
        {geometryBundle.topicEdges.map((edge) => {
          const isSelectedEdge = Boolean(activeSlug && (edge.source === activeSlug || edge.target === activeSlug))
          const isAiEdge = aiSet.size > 0 && (aiSet.has(edge.source) || aiSet.has(edge.target))
          const inDomain = activeDomain === 'all' || edge.sourceDomain === activeDomain || edge.targetDomain === activeDomain
          const opacity = isSelectedEdge ? 0.92 : isAiEdge ? 0.78 : activeDomain !== 'all' ? (inDomain ? 0.36 : 0.05) : 0.22
          const color = isSelectedEdge ? '#F7D59C' : isAiEdge ? edge.colorA : edge.colorB
          return (
            <SynapticPathLine key={edge.key} geometry={edge.geometry} color={color} opacity={opacity} />
          )
        })}

        {/* Animated synaptic impulse beads traveling across both connectome & curated topic edges */}
        <points ref={pulsePointsRef} geometry={pulseGeo} renderOrder={5}>
          <shaderMaterial
            vertexShader={PULSE_VERTEX}
            fragmentShader={PULSE_FRAGMENT}
            uniforms={pulseUniforms}
            vertexColors
            transparent
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </points>

        {/* 20 Interactive Knowledge Node Formations across 7 anatomical brain regions */}
        {TOPICS.map((topic) => {
          const isSelected = selectedSlug === topic.slug
          const isHovered = hoveredSlug === topic.slug
          const isRelated = relatedSlugs.has(topic.slug) && !isSelected
          const isAi = aiSet.has(topic.slug)
          const matchesDomain = activeDomain === 'all' || topic.domain === activeDomain
          const dimmed = activeDomain !== 'all' && !matchesDomain && !isSelected && !isRelated && !isAi
          const displayLabel = Boolean(
            interactive &&
              (isSelected ||
                isHovered ||
                isAi ||
                (!selectedSlug && showLabels && (activeDomain !== 'all' ? matchesDomain : topic.featured))),
          )

          return (
            <KnowledgeNodeFormation
              key={topic.slug}
              topic={topic}
              selected={isSelected}
              related={isRelated}
              hovered={isHovered}
              aiHighlighted={isAi}
              dimmed={dimmed}
              showLabel={displayLabel}
              reducedMotion={reducedMotion}
              onSelect={onSelectTopic}
              onHover={setHoveredSlug}
            />
          )
        })}

        {/* Subtle glowing anchor marker for currently focused region when no single node overrides */}
        {activeDomain !== 'all' && (
          <mesh position={DOMAIN_MAP[activeDomain].brainCenter} rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.05, 1.09, 48]} />
            <meshBasicMaterial
              color={DOMAIN_MAP[activeDomain].accentLight}
              side={THREE.DoubleSide}
              transparent
              opacity={0.28}
              depthWrite={false}
            />
          </mesh>
        )}
      </group>
    </>
  )
}
