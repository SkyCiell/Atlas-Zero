import { DOMAINS } from './domains.ts'
import type { DomainId, NeuralViewPreset } from './types.ts'

/**
 * Deterministic PRNG (Mulberry32) so procedural neural anatomy renders
 * identically across sessions and frames without random flicker.
 */
export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface CameraPose {
  pos: [number, number, number]
  target: [number, number, number]
  fov: number
}

export const BRAIN_CAMERA_PRESETS: Record<Exclude<NeuralViewPreset, 'focus' | DomainId>, CameraPose> = {
  // Elevated three-quarter lateral-anterior view showing full brain silhouette, fissure, cerebellum & stem roots
  overview: { pos: [7.8, 3.6, 13.6], target: [-0.25, 0.25, 0.0], fov: 38 },
  // Clean side silhouette profile (+X frontal right, -X occipital left, cerebellum & stem unmistakable)
  lateral: { pos: [0.0, 0.6, 16.5], target: [-0.2, 0.15, 0.0], fov: 34 },
  // Superior dorsal view highlighting longitudinal fissure & bilateral symmetry
  dorsal: { pos: [0.2, 16.2, 2.2], target: [-0.15, 0.6, 0.0], fov: 35 },
  // Close dive toward medial corpus callosum core
  core: { pos: [4.2, 3.2, 6.2], target: [0.0, 0.8, 0.0], fov: 42 },
}

export function getPresetCamera(preset: NeuralViewPreset): CameraPose {
  if (preset in BRAIN_CAMERA_PRESETS) {
    return BRAIN_CAMERA_PRESETS[preset as Exclude<NeuralViewPreset, 'focus' | DomainId>]
  }
  const dom = DOMAINS.find((d) => d.id === preset)
  if (dom) return dom.focusCamera
  return BRAIN_CAMERA_PRESETS.overview
}

/**
 * Smooth anatomical gyri/sulci folding field using domain-warped ridged sinusoids.
 * Returns roughly [-1, 1], where negative troughs carve tight sulcal valleys and
 * positive plateaus form rounded gyral crowns.
 */
export function corticalFoldField(x: number, y: number, z: number): number {
  const wx = x * 1.18 + 0.48 * Math.sin(y * 1.65 + z * 1.15)
  const wy = y * 1.24 + 0.46 * Math.sin(z * 1.55 - x * 1.12)
  const wz = z * 1.18 + 0.44 * Math.sin(x * 1.48 + y * 1.28)

  const r1 = 1 - Math.abs(Math.sin(wx * 1.42 + wy * 0.95 + Math.cos(wz * 1.12) * 0.72))
  const r2 = 1 - Math.abs(Math.sin(wy * 2.15 - wz * 1.75 + Math.cos(wx * 1.38) * 0.62))
  const r3 = 1 - Math.abs(Math.sin(wz * 2.95 + wx * 2.35 - wy * 1.65))

  const combined = r1 * 0.56 + r2 * 0.30 + r3 * 0.14
  // Sharpen sulcal creases subtly while keeping gyral ridges plump and organic
  return Math.pow(combined, 0.8) * 2.0 - 1.18
}

/**
 * Parametric surface point for either the left (side = -1) or right (side = +1)
 * cerebral hemisphere.
 *
 * Input unit direction (nx, ny, nz) lies on the unit sphere, where:
 *   +nx = anterior (frontal pole)
 *   -nx = posterior (occipital pole)
 *   +ny = superior (parietal crown)
 *   -ny = inferior (temporal / orbital base)
 *   nz  = signed medial-to-lateral fraction (internal mapping clamps to hemisphere)
 */
export function sampleHemispherePoint(
  unitX: number,
  unitY: number,
  unitZ: number,
  side: 1 | -1,
  scale = 1,
  includeFolds = true,
): [number, number, number, number] {
  // Remap full sphere into a single hemisphere envelope: lateral > 0, medial ~ 0
  const latRaw = (unitZ + 1) * 0.5 // 0 = medial fissure wall, 1 = outer lateral cortex
  const latProfile = Math.pow(Math.max(0.0001, latRaw), 0.72)

  // Macro dimensions (approximate human brain aspect ratio: L 10.3 : W 7.0 : H 5.0)
  let x = unitX * 4.88
  let y = unitY * 2.68 + 0.65
  const zWidth = 3.12 * (0.94 - 0.16 * unitX * unitX)
  let zLocal = 0.24 + latProfile * zWidth

  // Flatten medial wall cleanly against the longitudinal fissure
  if (latRaw < 0.22) {
    const f = latRaw / 0.22
    zLocal = 0.2 + f * f * 0.42
  }

  // Frontal pole rounding & gentle anterior lift
  if (unitX > 0.15) {
    const front = Math.min(1, (unitX - 0.15) / 0.85)
    y += 0.24 * front * (1 - Math.abs(unitY))
    zLocal *= 1 - 0.18 * front * front
  }

  // Parietal crown fullness slightly behind center
  const parietalBoost = Math.exp(-Math.pow(unitX + 0.12, 2) * 2.1) * Math.max(0, unitY)
  y += parietalBoost * 0.52

  // Occipital posterior taper and slight underside concavity (room for cerebellum!)
  if (unitX < -0.18) {
    const back = Math.min(1, (-unitX - 0.18) / 0.82)
    if (unitY < 0.12) {
      const notch = Math.pow(back, 1.15) * Math.min(1, (0.12 - unitY) * 1.65)
      y += notch * 1.12
    }
    zLocal *= 1 - 0.26 * back * back
    x -= 0.18 * back * (1 - Math.abs(unitY) * 0.5)
  }

  // Distinct temporal lobe bulge inferior-laterally around mid-brain
  const tempMaskX = Math.exp(-Math.pow((unitX - 0.08) / 0.48, 2))
  const tempMaskY = Math.exp(-Math.pow((unitY + 0.56) / 0.34, 2))
  const tempMaskZ = Math.min(1, Math.max(0, (latRaw - 0.25) / 0.7))
  const temporalBulge = tempMaskX * tempMaskY * tempMaskZ
  zLocal += temporalBulge * 0.58
  y -= temporalBulge * 0.68
  x += temporalBulge * 0.32

  // Subtle frontal orbital undercut beneath prefrontal pole
  if (unitX > 0.32 && unitY < -0.15) {
    const orb = Math.min(1, (unitX - 0.32) / 0.68) * Math.min(1, (-unitY - 0.15) / 0.85)
    y += orb * 0.48
  }

  // Diagonal Sylvian fissure groove separating temporal lobe from frontal/parietal
  const sylvianLineY = -0.28 + unitX * 0.38
  const distSylvian = Math.abs(unitY - sylvianLineY)
  const sylvianMask =
    Math.exp(-Math.pow(distSylvian / 0.14, 2)) *
    Math.max(0, 1 - Math.pow((unitX - 0.05) / 0.58, 2)) *
    Math.max(0, (latRaw - 0.42) / 0.58)

  // Slight central sulcus depression separating frontal (Technology) & parietal (Science)
  const distCentral = Math.abs(unitX - (0.18 - Math.max(0, unitY) * 0.25))
  const centralMask =
    Math.exp(-Math.pow(distCentral / 0.11, 2)) *
    Math.max(0, (unitY + 0.15) / 1.15) *
    Math.max(0, (latRaw - 0.28) / 0.72)

  // Apply gyri/sulci folding relief
  let fold = 0
  if (includeFolds) {
    const rawFold = corticalFoldField(x * 0.78, y * 0.78, zLocal * side * 0.78)
    const foldAmp = 0.27 * (0.38 + 0.62 * Math.min(1, latRaw / 0.32))
    fold = rawFold * foldAmp
    const sulcusCut = sylvianMask * 0.38 + centralMask * 0.19
    const disp = fold - sulcusCut

    // Push slightly along outward hemisphere direction
    const len = Math.hypot(unitX, unitY, latProfile - 0.18) || 1
    x += (unitX / len) * disp * 0.78
    y += (unitY / len) * disp * 0.88
    zLocal += ((latProfile - 0.18) / len) * disp * 0.9
  }

  return [x * scale, y * scale, zLocal * side * scale, fold]
}

/**
 * Sample a point on one of the two ridged cerebellum lobes nestled beneath the occipital pole.
 */
export function sampleCerebellumPoint(
  unitX: number,
  unitY: number,
  unitZ: number,
  side: 1 | -1,
): [number, number, number, number] {
  const folia = Math.sin(unitY * 26.0 + unitX * 2.5) * 0.055
  const x = -2.42 + unitX * 1.18 + folia * 0.6
  const y = -1.32 + unitY * 0.86 + Math.abs(unitX) * 0.08
  const z = side * (0.14 + Math.pow((unitZ + 1) * 0.5, 0.78) * 1.56) + side * folia * 0.7
  return [x, y, z, folia * 8]
}

/**
 * Map any 3D point inside the brain to the nearest knowledge domain anchor.
 */
export function nearestDomainForPoint(x: number, y: number, z: number): DomainId {
  let best: DomainId = 'science'
  let bestDist = Infinity
  for (const d of DOMAINS) {
    const [cx, cy, cz] = d.brainCenter
    const dx = x - cx
    const dy = y - cy
    const dz = z - cz
    const dist = dx * dx + dy * dy + dz * dz
    if (dist < bestDist) {
      bestDist = dist
      best = d.id
    }
  }
  return best
}

/**
 * Check if a point lies cleanly inside a given anatomical zone (used to blend
 * tractography hues naturally without abrupt hard seams).
 */
export function domainColorWeights(x: number, y: number, z: number): Array<{ id: DomainId; weight: number }> {
  const raw = DOMAINS.map((d) => {
    const [cx, cy, cz] = d.brainCenter
    const distSq = (x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2
    return { id: d.id, w: Math.exp(-distSq * 0.24) }
  })
  const sum = raw.reduce((s, r) => s + r.w, 0) || 1
  return raw.map((r) => ({ id: r.id, weight: r.w / sum }))
}
