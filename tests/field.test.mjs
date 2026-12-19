import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  capacity, distance, drop, fire, latch, lowFuel, reach, reset, sector, step, stern,
} from '../src/game/flight.ts'

function fly(s, ticks, thrust = false, turn = 0) {
  for (let i = 0; i < ticks; i++) {
    step(s, thrust, turn)
    for (const p of s.pieces) {
      if (s.towed.has(p.id)) assert.ok(distance(stern(s), p) <= reach + 1e-8)
    }
  }
}

function cut(s) {
  fly(s, 38, false, 1)
  fire(s)
  assert.equal(s.shot.hit, true)
  fly(s, 38, false, -1)
}

function haul(s) {
  cut(s)
  for (const mass of [8, 3, 5]) assert.equal(latch(s).mass, mass)
  assert.equal(s.towed.size, 3)
}

function maneuver(keys) {
  const s = sector()
  haul(s)
  for (const key of keys.split(' ')) {
    fly(s, 60, key.includes('W'), key.includes('A') ? -1 : key.includes('D') ? 1 : 0)
  }
  return s
}

test('ore accelerating out of a slow overlap leaves the patrol active', () => {
  const s = maneuver('WA D . W W . WD WA WA W')
  fly(s, 35, true, -1)
  const ore = s.pieces[1]
  const before = distance(ore, s.drone)
  assert.ok(before < 1.8 && Math.hypot(ore.vx, ore.vy) < 3)
  assert.equal(s.drone.disabled, false)
  fly(s, 1, true, -1)
  assert.ok(distance(ore, s.drone) > before && distance(ore, s.drone) < 1.8)
  assert.ok(Math.hypot(ore.vx, ore.vy) > 3)
  assert.equal(s.drone.disabled, false)
})

test('three cables stay bounded through a tight powered turn after coasting', () => {
  const s = maneuver('WA WA WD W W WA WA D W WD W D .')
  for (let i = 0; i < 60; i++) {
    fly(s, 1, true, 1)
    for (const [index, p] of s.pieces.entries()) {
      for (const other of s.pieces.slice(0, index)) assert.ok(distance(p, other) >= 2 - 1e-8)
    }
  }
  assert.equal(s.towed.size, 3)
  assert.equal(s.ticks, 916)
})

test('cutter misses straight ahead, behind and beyond range, then splits once per seed', () => {
  const s = sector()
  fire(s)
  assert.equal(s.rock.cut, false)
  fly(s, 114, false, -1)
  fire(s)
  assert.equal(s.rock.cut, false)
  const far = sector()
  fly(far, 360, true)
  fly(far, 145, false, 1)
  fire(far)
  assert.equal(far.rock.cut, false)
  for (const seed of [17, 42]) {
    const a = sector(seed), b = reset(a)
    cut(a)
    cut(b)
    assert.deepEqual(a, b)
    fly(a, 38, false, 1)
    fire(a)
    assert.equal(a.shot.hit, false)
    assert.deepEqual(a.pieces.map(p => p.id), [seed + '/engine', seed + '/ore', seed + '/core'])
  }
  assert.notDeepEqual(sector(17).rock, sector(42).rock)
})

test('three lines swing independently into patrol, dock once and replay after title', () => {
  function route(s) {
    haul(s)
    fly(s, 260, true)
    assert.equal(s.drone.disabled, false)
    assert.ok(Math.abs(s.pieces[2].vx - s.cargo.vx) > 1)
    while (!s.drone.disabled && s.ticks < 550) fly(s, 1, true)
    assert.ok(s.drone.disabled)
    const hit = s.pieces.find(p => distance(p, s.drone) <= 1.8 && Math.hypot(p.vx, p.vy) >= 3)
    assert.ok(hit && s.towed.has(hit.id))
    const x = s.drone.x
    fly(s, 400, true)
    assert.equal(s.drone.x, x)
    assert.equal(s.bank.size, 3)
    assert.equal(s.towed.size, 0)
  }
  const s = sector()
  route(s)
  assert.equal(s.result, 'paid')
  const retry = reset(s)
  route(retry)
  assert.deepEqual(retry, { ...s, result: 'practice' })
  const title = sector(s.seed, s.bank)
  route(title)
  assert.deepEqual(title, retry)
})

test('loose pieces never settle and a mixed receipt only adds new IDs', () => {
  const s = sector()
  cut(s)
  latch(s)
  fly(s, 720, true)
  assert.deepEqual([...s.bank], ['17/engine'])
  assert.equal(s.drone.disabled, false)
  const next = reset(s)
  haul(next)
  fly(next, 720, true)
  assert.equal(next.result, 'paid')
  assert.equal(next.bank.size, 3)
})

test('drop leaves moving loads free, a loose hit and a slow overlap cannot disable patrol', () => {
  const s = sector()
  haul(s)
  fly(s, 310, true)
  const before = structuredClone(s.pieces)
  drop(s)
  assert.deepEqual(s.pieces, before)
  let contact = false
  for (let i = 0; i < 140; i++) {
    fly(s, 1, true)
    contact ||= s.pieces.some(p => distance(p, s.drone) < 1.8)
  }
  assert.ok(contact)
  assert.equal(s.drone.disabled, false)
  assert.equal(s.bank.size, 0)
  const slow = sector()
  latch(slow)
  Object.assign(slow.cargo, { x: 3, y: 7.5 })
  slow.tug.y = 6
  fly(slow, 10)
  assert.equal(slow.drone.disabled, false)
})

test('thrust alone burns fuel, warning crosses once, failure freezes and retry protects inventory', () => {
  const first = sector()
  latch(first)
  fly(first, 720, true)
  const s = reset(first)
  haul(s)
  fly(s, 126, false, 1)
  assert.equal(s.fuel, capacity)
  fly(s, capacity - lowFuel - 1, true)
  assert.equal(s.fuel, lowFuel + 1)
  fly(s, 1, true)
  assert.equal(s.fuel, lowFuel)
  fly(s, 60)
  assert.equal(s.fuel, lowFuel)
  fly(s, lowFuel, true)
  assert.equal(s.result, 'empty')
  assert.equal(s.towed.size, 0)
  assert.deepEqual([...s.bank], ['17/engine'])
  const stopped = structuredClone(s)
  fly(s, 20, true, 1)
  fire(s)
  latch(s)
  assert.deepEqual(s, stopped)
  const retry = reset(s)
  assert.equal(retry.fuel, capacity)
  haul(retry)
  fly(retry, 720, true)
  assert.equal(retry.bank.size, 3)
})

test('cutter and passing tug leave the patrol active', () => {
  const s = sector()
  cut(s)
  fly(s, 18, false, 1)
  fire(s)
  assert.equal(s.drone.disabled, false)
  let passed = false
  for (let i = 0; i < 240; i++) {
    fly(s, 1, true)
    passed ||= distance(s.tug, s.drone) < 1.8
  }
  assert.ok(passed)
  assert.equal(s.drone.disabled, false)
})
