import { towAcceleration } from './tow.ts'

export const dt = 1 / 120
export const dock = { x: 0, y: 24, radius: 3 }
export const reach = 6
const body = (x: number, y: number, mass: number) => ({ x, y, mass, vx: 0, vy: 0 })
type Point = { x: number, y: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

const piece = (id: string, x: number, y: number, mass: number) =>
  ({ ...body(x, y, mass), id })
type Piece = ReturnType<typeof piece>
export const capacity = 15 * 120
export const lowFuel = capacity / 5
export const laserRange = 12
export const rockRadius = 1.55
const impactRadius = 1.8

export function sector(seed = 17, bank = new Set<string>(), engine = false, hard = false) {
  const offset = Math.sin(seed) * 1.4
  const cargo = piece(seed + '/engine', offset, -5, 8)
  const rock = { x: 3.25 + offset * 0.1, y: 3.25, cut: false }
  return {
    seed, bank, engine, hard,
    storm: hard ? { x: 7, y: 12 + offset, radius: 2.5 } : null,
    tug: body(0, 0, 10), cargo, pieces: [cargo], rock,
    drone: { x: 3, y: 7.5, disabled: false }, ticks: 0, fuel: capacity,
    shot: null as null | { from: Point, to: Point, until: number, hit: boolean },
    towed: new Set<string>(),
    get attached() { return this.towed.size > 0 },
    id: cargo.id, heading: 0, strain: 0,
    result: '' as '' | 'paid' | 'practice' | 'empty' | 'wreck',
  }
}
export type Flight = ReturnType<typeof sector>

export function reset(s: Flight) {
  return sector(s.seed, s.bank, s.engine, s.hard)
}

export function stern(s: Flight) {
  return { x: s.tug.x - Math.sin(s.heading), y: s.tug.y - Math.cos(s.heading) }
}

export function target(s: Flight) {
  if (s.result) return
  const anchor = stern(s)
  return s.pieces.filter(p => !s.towed.has(p.id) && distance(anchor, p) <= reach + 1e-8)
    .sort((a, b) => distance(anchor, a) - distance(anchor, b))[0]
}

export function eligible(s: Flight) {
  return !!target(s)
}

export function drop(s: Flight) {
  s.towed.clear()
  s.strain = 0
}

export function latch(s: Flight) {
  const p = target(s)
  if (p) s.towed.add(p.id)
  else drop(s)
  return p
}

// Intersect a finite forward ray with the rock's circular silhouette.
export function aim(s: Flight) {
  const dx = Math.sin(s.heading), dy = Math.cos(s.heading)
  const x = s.rock.x - s.tug.x, y = s.rock.y - s.tug.y
  const along = x * dx + y * dy
  const chord = Math.sqrt(rockRadius ** 2 - (x * dy - y * dx) ** 2)
  const hit = !s.rock.cut && along + chord >= 0 && along - chord <= laserRange
  const length = hit ? Math.max(0, along - chord) : laserRange
  return { hit, from: { x: s.tug.x, y: s.tug.y },
    to: { x: s.tug.x + dx * length, y: s.tug.y + dy * length } }
}

export function fire(s: Flight) {
  if (s.result) return
  s.shot = { ...aim(s), until: s.ticks + 24 }
  if (!s.shot.hit) return
  const { x, y } = s.rock
  s.rock.cut = true
  s.pieces.push(piece(s.seed + '/ore', x - 1.3, y + 0.45, 3),
    piece(s.seed + '/core', x + 1.3, y - 0.45, 5))
}

// Project onto the cable limit or hull separation, sharing correction by inverse mass.
// Only cancel closing (hulls) or separating (cable) speed. Preserve lateral swing.
function constrain(s: Flight, tug: ReturnType<typeof body>, cargo: Piece, anchor: Point, limit: number, cable: boolean, turn = 0) {
  const d = distance(cargo, anchor)
  if (cable ? d <= limit : d >= limit) return 0
  const nx = d ? (cargo.x - anchor.x) / d : 1
  const ny = d ? (cargo.y - anchor.y) / d : 0
  const radial = (cargo.vx - tug.vx + turn * Math.cos(s.heading)) * nx
    + (cargo.vy - tug.vy - turn * Math.sin(s.heading)) * ny
  const impulse = cable ? Math.max(0, radial) : Math.min(0, radial)
  const share = cargo.mass / (tug.mass + cargo.mass)
  for (const b of [tug, cargo]) {
    const weight = b === tug ? share : share - 1
    b.x += nx * (d - limit) * weight
    b.y += ny * (d - limit) * weight
    b.vx += nx * impulse * weight
    b.vy += ny * impulse * weight
  }
  if (cable) s.strain = Math.max(s.strain, Math.min(1, impulse / (12 * dt)))
  return Math.abs(d - limit)
}

export function step(s: Flight, thrust = false, direction = 0) {
  if (s.result) return
  s.ticks++
  if (thrust && --s.fuel === 0) {
    drop(s)
    s.result = 'empty'
    return
  }
  const turn = direction * 2.5
  s.heading += turn * dt
  const { tug, drone } = s
  // Only a new entry can strike. A slow overlap may accelerate on the way out.
  const outside = !drone.disabled && s.attached
    ? s.pieces.filter(p => s.towed.has(p.id) && distance(p, drone) > impactRadius)
    : []
  const dv = thrust ? towAcceleration(s.engine ? 126 : 90, tug.mass, 0) * dt : 0
  tug.vx += Math.sin(s.heading) * dv
  tug.vy += Math.cos(s.heading) * dv
  for (const b of [tug, ...s.pieces]) {
    b.vx *= 1 - 0.55 * dt
    b.vy *= 1 - 0.55 * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
  }
  s.strain *= 0.965
  // Revisit earlier lines as subsequent loads move the common anchor.
  const maxPasses = 128
  for (let i = 0; i < maxPasses; i++) {
    let correction = 0
    for (const [index, p] of s.pieces.entries()) {
      for (let j = 0; j < index; j++) {
        const other = s.pieces[j]
        correction += constrain(s, other, p, other, 2, false)
      }
      correction += constrain(s, tug, p, tug, 2, false)
      if (s.towed.has(p.id)) correction += constrain(s, tug, p, stern(s), reach, true, turn)
    }
    if (correction < 1e-10 || s.pieces.length === 1) break
    if (i === maxPasses - 1) {
      // Finish residual stretch against a fixed stern so later lines cannot undo it.
      const anchor = stern(s)
      for (const p of s.pieces) {
        const d = distance(p, anchor)
        if (!s.towed.has(p.id) || d <= reach) continue
        p.x = anchor.x + (p.x - anchor.x) * reach / d
        p.y = anchor.y + (p.y - anchor.y) * reach / d
      }
    }
  }

  if (s.storm) {
    s.storm.x = 7 * Math.cos(s.ticks * dt * 0.65)
    if (distance(tug, s.storm) <= s.storm.radius) {
      drop(s)
      s.result = 'wreck'
      return
    }
  }
  if (!drone.disabled) {
    drone.x = 3 + Math.sin(s.ticks * dt * 1.5) * 0.5
    drone.disabled = outside.some(p => distance(p, drone) <= impactRadius
      && p.vx * (drone.x - p.x) + p.vy * (drone.y - p.y) > 0
      && Math.hypot(p.vx, p.vy) >= 3)
  }
  if (s.attached && distance(tug, dock) <= dock.radius) {
    const before = s.bank.size
    for (const p of s.pieces) if (s.towed.has(p.id)) s.bank.add(p.id)
    s.result = s.bank.size > before ? 'paid' : 'practice'
    drop(s)
  }
}
