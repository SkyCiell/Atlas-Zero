import * as THREE from 'three'
import {
  createSeededRng,
  domainColorWeights,
  sampleCerebellumPoint,
  sampleHemispherePoint,
} from '../../data/brainAtlas.ts'
import { DOMAINS, DOMAIN_MAP } from '../../data/domains.ts'
import { TOPICS, getAllTopicEdges } from '../../data/topics.ts'
import type { DomainId } from '../../data/types.ts'

const DOMAIN_COLORS: Record<DomainId, THREE.Color> = DOMAINS.reduce(
  (acc, d) => {
    acc[d.id] = new THREE.Color(d.accent)
    return acc
  },
  {} as Record<DomainId, THREE.Color>,
)

function blendDomainColor(x: number, y: number, z: number, out: THREE.Color, brighten = 1): void {
  const weights = domainColorWeights(x, y, z)
  let r = 0
  let g = 0
  let b = 0
  for (const w of weights) {
    const c = DOMAIN_COLORS[w.id]
    r += c.r * w.weight
    g += c.g * w.weight
    b += c.b * w.weight
  }
  out.setRGB(Math.min(1, r * brighten), Math.min(1, g * brighten), Math.min(1, b * brighten))
}

/**
 * Build left (-1) or right (+1) cerebral hemisphere surface with organic gyri/sulci folding.
 * Includes a `aFold` vertex attribute (negative in sulci, positive on gyral ridges).
 */
export function buildHemisphereGeometry(side: 1 | -1, segU = 72, segV = 48): THREE.BufferGeometry {
  const positions: number[] = []
  const folds: number[] = []
  const indices: number[] = []

  for (let v = 0; v <= segV; v++) {
    const phi = (v / segV) * Math.PI // 0 top (+y) -> PI bottom (-y)
    const sinPhi = Math.sin(phi)
    const cosPhi = Math.cos(phi)

    for (let u = 0; u <= segU; u++) {
      const theta = (u / segU) * Math.PI * 2
      const ux = Math.cos(theta) * sinPhi
      const uy = cosPhi
      const uz = Math.sin(theta) * sinPhi

      const [px, py, pz, fold] = sampleHemispherePoint(ux, uy, uz, side, 1, true)
      positions.push(px, py, pz)
      folds.push(fold)
    }
  }

  const stride = segU + 1
  for (let v = 0; v < segV; v++) {
    for (let u = 0; u < segU; u++) {
      const a = v * stride + u
      const b = a + 1
      const c = a + stride
      const d = c + 1
      // Flip winding cleanly per hemisphere so normals always point outward
      if (side === 1) {
        indices.push(a, c, b, b, c, d)
      } else {
        indices.push(a, b, c, b, d, c)
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('aFold', new THREE.Float32BufferAttribute(folds, 1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Build one finely ridged cerebellum hemisphere nestled beneath the occipital pole.
 */
export function buildCerebellumGeometry(side: 1 | -1, segU = 40, segV = 28): THREE.BufferGeometry {
  const positions: number[] = []
  const folds: number[] = []
  const indices: number[] = []

  for (let v = 0; v <= segV; v++) {
    const phi = (v / segV) * Math.PI
    const sinPhi = Math.sin(phi)
    const cosPhi = Math.cos(phi)
    for (let u = 0; u <= segU; u++) {
      const theta = (u / segU) * Math.PI * 2
      const ux = Math.cos(theta) * sinPhi
      const uy = cosPhi
      const uz = Math.sin(theta) * sinPhi
      const [px, py, pz, fold] = sampleCerebellumPoint(ux, uy, uz, side)
      positions.push(px, py, pz)
      folds.push(fold)
    }
  }

  const stride = segU + 1
  for (let v = 0; v < segV; v++) {
    for (let u = 0; u < segU; u++) {
      const a = v * stride + u
      const b = a + 1
      const c = a + stride
      const d = c + 1
      if (side === 1) indices.push(a, c, b, b, c, d)
      else indices.push(a, b, c, b, d, c)
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('aFold', new THREE.Float32BufferAttribute(folds, 1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return geo
}

/**
 * Faint architectural-neuroscience contour lines tracing gyri/sulci across both hemispheres,
 * making the human brain silhouette unmistakable from every angle and distance.
 */
export function buildCorticalContours(): THREE.BufferGeometry {
  const positions: number[] = []
  const colors: number[] = []
  const tmp = new THREE.Color()

  const addLoop = (side: 1 | -1, samples: (t: number) => [number, number, number]) => {
    const steps = 72
    let prev: [number, number, number] | null = null
    for (let i = 0; i <= steps; i++) {
      const t = i / steps
      const [ux, uy, uz] = samples(t)
      const [px, py, pz, fold] = sampleHemispherePoint(ux, uy, uz, side, 1.008, true)
      if (prev) {
        positions.push(prev[0], prev[1], prev[2], px, py, pz)
        const boost = 0.56 + Math.max(0, fold) * 1.85
        blendDomainColor(px, py, pz, tmp, boost)
        colors.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b)
      }
      prev = [px, py, pz]
    }
  }

  for (const side of [-1, 1] as const) {
    // Sagittal-oblique contours along lateral cortex
    for (let k = 0; k < 12; k++) {
      const latAngle = -0.35 + (k / 11) * 1.95
      const uzFixed = Math.sin(latAngle)
      const r = Math.cos(latAngle)
      addLoop(side, (t) => {
        const a = t * Math.PI * 2
        return [Math.cos(a) * r, Math.sin(a) * r, uzFixed]
      })
    }
    // Coronal cross-sections revealing anterior-posterior gyri rhythm
    for (let k = 1; k < 12; k++) {
      const phi = (k / 12) * Math.PI
      const sinP = Math.sin(phi)
      const cosP = Math.cos(phi)
      addLoop(side, (t) => {
        const a = t * Math.PI * 2
        return [cosP, Math.sin(a) * sinP, Math.cos(a) * sinP]
      })
    }
  }

  // Fine horizontal cerebellar folia contour striations
  const foliaCol = new THREE.Color('#9DBFB1')
  for (const side of [-1, 1] as const) {
    for (let k = 1; k <= 10; k++) {
      const phi = (k / 11) * Math.PI
      const sinP = Math.sin(phi)
      const cosP = Math.cos(phi)
      let prev: [number, number, number] | null = null
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2
        const [px, py, pz] = sampleCerebellumPoint(Math.cos(a) * sinP, cosP, Math.sin(a) * sinP, side)
        if (prev) {
          positions.push(prev[0], prev[1], prev[2], px, py, pz)
          colors.push(foliaCol.r * 0.72, foliaCol.g * 0.72, foliaCol.b * 0.72, foliaCol.r * 0.72, foliaCol.g * 0.72, foliaCol.b * 0.72)
        }
        prev = [px, py, pz]
      }
    }
  }

  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  return geo
}

/**
 * Arched corpus callosum commissural tracts + descending brainstem/spinal neural roots
 * fading organically into distant depth below the cerebellum.
 */
export function buildCallosumAndStemGeometry(): {
  callosumLines: THREE.BufferGeometry
  stemLines: THREE.BufferGeometry
} {
  const rng = createSeededRng(202607)

  // Corpus callosum fiber bridge
  const cPos: number[] = []
  const cCol: number[] = []
  const gold = new THREE.Color('#E5D1A4')
  const teal = new THREE.Color('#8ED8C7')
  const copper = new THREE.Color('#F0A888')
  const tmp = new THREE.Color()

  for (let i = 0; i < 110; i++) {
    const u = i / 109
    const xBase = -2.15 + u * 4.35
    const archY = 0.65 + Math.sin(u * Math.PI) * 0.85 + (rng() - 0.5) * 0.25
    const zSpan = 0.95 + rng() * 1.15
    const pts: THREE.Vector3[] = []
    for (let s = 0; s <= 12; s++) {
      const f = (s / 12) * 2 - 1
      const z = f * zSpan
      const y = archY - Math.pow(Math.abs(f), 1.8) * (0.28 + rng() * 0.2)
      const x = xBase + Math.sin(f * Math.PI) * (rng() - 0.5) * 0.22
      pts.push(new THREE.Vector3(x, y, z))
    }
    tmp.copy(gold).lerp(u > 0.55 ? copper : teal, 0.35 + rng() * 0.25)
    const bright = 0.52 + rng() * 0.38
    for (let s = 0; s < pts.length - 1; s++) {
      const a = pts[s]
      const b = pts[s + 1]
      cPos.push(a.x, a.y, a.z, b.x, b.y, b.z)
      cCol.push(tmp.r * bright, tmp.g * bright, tmp.b * bright, tmp.r * bright, tmp.g * bright, tmp.b * bright)
    }
  }

  const callosumLines = new THREE.BufferGeometry()
  callosumLines.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3))
  callosumLines.setAttribute('color', new THREE.Float32BufferAttribute(cCol, 3))

  // Descending brainstem stalk dissolving smoothly into deep neural roots
  const sPos: number[] = []
  const sCol: number[] = []
  const rootColor = new THREE.Color('#8CA397')
  const warmRoot = new THREE.Color('#D8C39E')

  for (let i = 0; i < 86; i++) {
    const angle = (i / 86) * Math.PI * 2 + (rng() - 0.5) * 0.16
    const coreRad = 0.16 + rng() * 0.52
    const spreadOut = i % 3 === 0 ? 1.8 + rng() * 2.2 : 0.45 + rng() * 0.9
    const depth = 4.6 + rng() * 3.1
    const segs = 16
    const pts: THREE.Vector3[] = []
    for (let s = 0; s <= segs; s++) {
      const t = s / segs
      const taper = 1 - t * 0.55 + Math.pow(t, 2.3) * spreadOut
      const swayX = -0.82 - t * 0.72 + Math.sin(t * 2.6 + angle) * (0.14 + t * 0.32)
      const swayY = -0.55 - t * depth
      const px = swayX + Math.cos(angle) * coreRad * taper
      const pz = Math.sin(angle) * coreRad * taper * (0.95 + Math.pow(t, 2.0) * 0.55)
      pts.push(new THREE.Vector3(px, swayY, pz))
    }
    tmp.copy(rootColor).lerp(warmRoot, rng() * 0.45)
    for (let s = 0; s < segs; s++) {
      const fadeA = (1 - s / segs) * 0.78
      const fadeB = (1 - (s + 1) / segs) * 0.78
      sPos.push(pts[s].x, pts[s].y, pts[s].z, pts[s + 1].x, pts[s + 1].y, pts[s + 1].z)
      sCol.push(
        tmp.r * fadeA,
        tmp.g * fadeA,
        tmp.b * fadeA,
        tmp.r * fadeB,
        tmp.g * fadeB,
        tmp.b * fadeB,
      )
    }
  }

  const stemLines = new THREE.BufferGeometry()
  stemLines.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3))
  stemLines.setAttribute('color', new THREE.Float32BufferAttribute(sCol, 3))

  return { callosumLines, stemLines }
}

/**
 * Dense seeded internal micro-neurons + outer neural halo wisps + organic axonal pathways.
 * Keeps triangle/point count mid-range-GPU friendly while producing unmistakable volumetric DTI density.
 */
export function buildNeuralTissueAndTracts(): {
  neuronPoints: THREE.BufferGeometry
  haloPoints: THREE.BufferGeometry
  axonalLines: THREE.BufferGeometry
  ambientPulsePaths: Array<{ points: THREE.Vector3[]; color: THREE.Color; speed: number; phase: number }>
} {
  const rng = createSeededRng(420719)
  const nPos: number[] = []
  const nCol: number[] = []
  const nSize: number[] = []
  const nPhase: number[] = []
  const tmp = new THREE.Color()

  const sampledNodes: THREE.Vector3[] = []

  // Cortical + subcortical micro-neurons (2,300 points strictly inside cerebral hemispheres)
  for (let i = 0; i < 2300; i++) {
    const side: 1 | -1 = i % 2 === 0 ? 1 : -1
    const u = rng() * 2 - 1
    const theta = rng() * Math.PI * 2
    const sqrtOneMinusU2 = Math.sqrt(Math.max(0, 1 - u * u))
    const ux = sqrtOneMinusU2 * Math.cos(theta)
    const uy = u
    const uz = sqrtOneMinusU2 * Math.sin(theta)
    // Concentrate heavily along cortical gray-matter ribbon (0.76..1.0) with sparse white-matter interior
    const isOuter = rng() < 0.78
    const radialScale = isOuter ? 0.8 + rng() * 0.19 : 0.35 + rng() * 0.45
    const [px, py, pz] = sampleHemispherePoint(ux, uy, uz, side, radialScale, true)

    nPos.push(px, py, pz)
    blendDomainColor(px, py, pz, tmp, isOuter ? 1.15 : 0.72)
    nCol.push(tmp.r, tmp.g, tmp.b)
    nSize.push(isOuter ? 0.9 + rng() * 1.4 : 0.6 + rng() * 0.9)
    nPhase.push(rng() * Math.PI * 2)

    if (sampledNodes.length < 440 && isOuter && radialScale > 0.82) {
      sampledNodes.push(new THREE.Vector3(px, py, pz))
    }
  }

  // Cerebellum granular neurons (320 points)
  for (let i = 0; i < 320; i++) {
    const side: 1 | -1 = i % 2 === 0 ? 1 : -1
    const u = rng() * 2 - 1
    const theta = rng() * Math.PI * 2
    const s = Math.sqrt(Math.max(0, 1 - u * u))
    const [px, py, pz] = sampleCerebellumPoint(s * Math.cos(theta), u, s * Math.sin(theta), side)
    nPos.push(px, py, pz)
    tmp.set('#9DB3A7').lerp(new THREE.Color('#D8C39E'), rng() * 0.32)
    nCol.push(tmp.r, tmp.g, tmp.b)
    nSize.push(0.75 + rng() * 1.0)
    nPhase.push(rng() * Math.PI * 2)
  }

  const neuronPoints = new THREE.BufferGeometry()
  neuronPoints.setAttribute('position', new THREE.Float32BufferAttribute(nPos, 3))
  neuronPoints.setAttribute('color', new THREE.Float32BufferAttribute(nCol, 3))
  neuronPoints.setAttribute('aSize', new THREE.Float32BufferAttribute(nSize, 1))
  neuronPoints.setAttribute('aPhase', new THREE.Float32BufferAttribute(nPhase, 1))

  // Distant outer dendritic universe wisps fading into deep space (480 points)
  const hPos: number[] = []
  const hCol: number[] = []
  const hSize: number[] = []
  const hPhase: number[] = []

  for (let i = 0; i < 480; i++) {
    const theta = rng() * Math.PI * 2
    const phi = Math.acos(2 * rng() - 1)
    const dist = 6.2 + Math.pow(rng(), 0.72) * 15.5
    const px = Math.sin(phi) * Math.cos(theta) * dist * 1.25
    const py = Math.cos(phi) * dist * 0.78 + 0.2
    const pz = Math.sin(phi) * Math.sin(theta) * dist
    hPos.push(px, py, pz)
    blendDomainColor(px * 0.45, py * 0.45, pz * 0.45, tmp, 0.55)
    hCol.push(tmp.r, tmp.g, tmp.b)
    hSize.push(0.45 + rng() * 1.1)
    hPhase.push(rng() * Math.PI * 2)
  }

  const haloPoints = new THREE.BufferGeometry()
  haloPoints.setAttribute('position', new THREE.Float32BufferAttribute(hPos, 3))
  haloPoints.setAttribute('color', new THREE.Float32BufferAttribute(hCol, 3))
  haloPoints.setAttribute('aSize', new THREE.Float32BufferAttribute(hSize, 1))
  haloPoints.setAttribute('aPhase', new THREE.Float32BufferAttribute(hPhase, 1))

  // Organic axonal fiber pathways tracing nearby cortical nodes & long-range association tracts
  const aPos: number[] = []
  const aCol: number[] = []
  const ambientPulsePaths: Array<{ points: THREE.Vector3[]; color: THREE.Color; speed: number; phase: number }> = []
  const cA = new THREE.Color()
  const cB = new THREE.Color()

  for (let i = 0; i < sampledNodes.length; i++) {
    const pA = sampledNodes[i]
    // Connect each sampled node to 1-2 local cortical neighbors curving softly inward
    let added = 0
    for (let attempt = 0; attempt < 18 && added < 2; attempt++) {
      const j = Math.floor(rng() * sampledNodes.length)
      if (j === i) continue
      const pB = sampledNodes[j]
      const dist = pA.distanceTo(pB)
      if (dist > 0.6 && dist < (added === 0 ? 2.45 : 4.2)) {
        const mid = pA.clone().add(pB).multiplyScalar(0.5)
        // Gently curve inward toward white matter core for authentic U-fiber / tractography arc
        mid.multiplyScalar(dist < 2.5 ? 0.92 : 0.72)
        const curve = new THREE.QuadraticBezierCurve3(pA, mid, pB)
        const pts = curve.getPoints(10)
        blendDomainColor(pA.x, pA.y, pA.z, cA, 0.42)
        blendDomainColor(pB.x, pB.y, pB.z, cB, 0.42)
        for (let s = 0; s < pts.length - 1; s++) {
          const t0 = s / (pts.length - 1)
          const t1 = (s + 1) / (pts.length - 1)
          const col0 = cA.clone().lerp(cB, t0)
          const col1 = cA.clone().lerp(cB, t1)
          aPos.push(pts[s].x, pts[s].y, pts[s].z, pts[s + 1].x, pts[s + 1].y, pts[s + 1].z)
          aCol.push(col0.r, col0.g, col0.b, col1.r, col1.g, col1.b)
        }
        if (ambientPulsePaths.length < 78 && rng() < 0.25) {
          const pulseCol = new THREE.Color().copy(cA).multiplyScalar(2.4)
          ambientPulsePaths.push({
            points: pts,
            color: pulseCol,
            speed: 0.14 + rng() * 0.24,
            phase: rng(),
          })
        }
        added++
      }
    }
  }

  // Radiating peripheral neural tendrils dissolving away from the brain silhouette
  for (let i = 0; i < 60; i++) {
    const start = sampledNodes[Math.floor(rng() * sampledNodes.length)]
    if (!start) continue
    const dir = start.clone().normalize()
    const end = start.clone().addScaledVector(dir, 2.2 + rng() * 3.8)
    const mid = start.clone().lerp(end, 0.5).add(new THREE.Vector3((rng() - 0.5) * 1.4, (rng() - 0.5) * 1.4, (rng() - 0.5) * 1.4))
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end)
    const pts = curve.getPoints(10)
    blendDomainColor(start.x, start.y, start.z, cA, 0.5)
    for (let s = 0; s < pts.length - 1; s++) {
      const f0 = (1 - s / (pts.length - 1)) * 0.55
      const f1 = (1 - (s + 1) / (pts.length - 1)) * 0.55
      aPos.push(pts[s].x, pts[s].y, pts[s].z, pts[s + 1].x, pts[s + 1].y, pts[s + 1].z)
      aCol.push(cA.r * f0, cA.g * f0, cA.b * f0, cA.r * f1, cA.g * f1, cA.b * f1)
    }
  }

  const axonalLines = new THREE.BufferGeometry()
  axonalLines.setAttribute('position', new THREE.Float32BufferAttribute(aPos, 3))
  axonalLines.setAttribute('color', new THREE.Float32BufferAttribute(aCol, 3))

  return { neuronPoints, haloPoints, axonalLines, ambientPulsePaths }
}

/**
 * Curated topic-to-topic synaptic connection curves driving both bright interactive
 * pathway highlights and traveling energy pulses.
 */
export interface TopicEdgeCurve {
  key: string
  source: string
  target: string
  sourceDomain: DomainId
  targetDomain: DomainId
  points: THREE.Vector3[]
  geometry: THREE.BufferGeometry
  colorA: string
  colorB: string
}

export function buildTopicSynapticCurves(): TopicEdgeCurve[] {
  const bySlug = new Map(TOPICS.map((t) => [t.slug, t]))
  const edges = getAllTopicEdges()
  const out: TopicEdgeCurve[] = []

  for (const edge of edges) {
    const a = bySlug.get(edge.source)
    const b = bySlug.get(edge.target)
    if (!a || !b) continue

    const vA = new THREE.Vector3(...a.brainPos)
    const vB = new THREE.Vector3(...b.brainPos)
    const mid = vA.clone().add(vB).multiplyScalar(0.5)
    // Route inter-hemispheric bridges gracefully through corpus callosum core
    const crossesHemisphere = vA.z * vB.z < 0
    if (crossesHemisphere) {
      mid.z *= 0.12
      mid.y = Math.max(0.55, mid.y * 0.72 + 0.35)
    } else {
      mid.multiplyScalar(0.84)
      mid.y += 0.28
    }

    const curve = new THREE.CatmullRomCurve3([vA, mid, vB])
    const pts = curve.getPoints(32)
    const pos: number[] = []
    for (let i = 0; i < pts.length; i++) {
      pos.push(pts[i].x, pts[i].y, pts[i].z)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))

    out.push({
      key: edge.key,
      source: edge.source,
      target: edge.target,
      sourceDomain: a.domain,
      targetDomain: b.domain,
      points: pts,
      geometry,
      colorA: DOMAIN_MAP[a.domain].accentLight,
      colorB: DOMAIN_MAP[b.domain].accentLight,
    })
  }

  return out
}
