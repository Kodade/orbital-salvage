import { towAcceleration } from './tow.ts'

export const dt = 1 / 120
export const dock = { x: 0, y: 24, radius: 3 }
export const reach = 6
const body = (x: number, y: number, mass: number) => ({ x, y, mass, vx: 0, vy: 0 })
type Point = { x: number, y: number }
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

export function sector(seed = 17, bank = new Set<string>()) {
  const offset = Math.sin(seed) * 1.4
  return {
    seed, bank, tug: body(0, 0, 10), cargo: body(offset, -5, 8),
    id: seed + '/engine', heading: 0, attached: false, strain: 0,
    result: '' as '' | 'paid' | 'practice',
  }
}
export type Flight = ReturnType<typeof sector>

export function reset(s: Flight) {
  return sector(s.seed, s.bank)
}

export function stern(s: Flight) {
  return { x: s.tug.x - Math.sin(s.heading), y: s.tug.y - Math.cos(s.heading) }
}

export function eligible(s: Flight) {
  return !s.result && !s.attached && distance(stern(s), s.cargo) <= reach + 1e-8
}

export function latch(s: Flight) {
  const attach = eligible(s)
  s.attached = attach
  s.strain = 0
}

// Project onto the cable limit or hull separation, sharing correction by inverse mass.
// Only cancel closing (hulls) or separating (cable) speed. Preserve lateral swing.
function constrain(s: Flight, anchor: Point, limit: number, cable: boolean, turn = 0) {
  const { tug, cargo } = s
  const d = distance(cargo, anchor)
  if (cable ? d <= limit : d >= limit) return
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
}

export function step(s: Flight, thrust = false, direction = 0) {
  if (s.result) return
  const turn = direction * 2.5
  s.heading += turn * dt
  const { tug, cargo } = s
  const dv = thrust ? towAcceleration(90, tug.mass, 0) * dt : 0
  tug.vx += Math.sin(s.heading) * dv
  tug.vy += Math.cos(s.heading) * dv
  for (const b of [tug, cargo]) {
    b.vx *= 1 - 0.55 * dt
    b.vy *= 1 - 0.55 * dt
    b.x += b.vx * dt
    b.y += b.vy * dt
  }
  constrain(s, tug, 2, false)
  s.strain *= 0.965
  if (s.attached) constrain(s, stern(s), reach, true, turn)

  if (s.attached && distance(tug, dock) <= dock.radius) {
    s.result = s.bank.has(s.id) ? 'practice' : 'paid'
    s.bank.add(s.id)
    s.attached = false
    s.strain = 0
  }
}
