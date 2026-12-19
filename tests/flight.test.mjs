import { test } from 'node:test'
import assert from 'node:assert/strict'
import { sector, step, latch, reset, distance, stern, reach, dock, eligible } from '../src/game/flight.ts'

function fly(s, ticks, turn = 0) {
  for (let i = 0; i < ticks; i++) {
    step(s, true, turn)
    if (s.attached) assert.ok(distance(stern(s), s.cargo) <= reach + 1e-8)
  }
}

test('identical thrust slows the tug when the line takes load', () => {
  const empty = sector(), loaded = sector()
  latch(loaded)
  fly(empty, 150)
  fly(loaded, 150)
  assert.ok(loaded.tug.vy < empty.tug.vy * 0.75)
  assert.ok(loaded.cargo.vy > 0 && loaded.strain > 0)
  assert.equal(eligible(empty), false)
  latch(empty)
  assert.equal(empty.attached, false)
})

test('turn swings cargo, release preserves momentum and removes the constraint', () => {
  const s = sector()
  latch(s)
  fly(s, 150)
  fly(s, 75, 1)
  assert.ok(Math.abs(s.tug.vx - s.cargo.vx) > 1)
  const before = { ...s.cargo }
  latch(s)
  assert.deepEqual(s.cargo, before)
  assert.equal(s.strain, 0)
  fly(s, 120)
  assert.ok(distance(stern(s), s.cargo) > reach)
})

test('seeded input replay, drop, relatch, approach and repeat settlement', () => {
  const s = sector(42)
  assert.notDeepEqual(s.cargo, sector(43).cargo)
  function route(run) {
    latch(run)
    fly(run, 30, 1)
    latch(run)
    fly(run, 30, -1)
    latch(run)
    assert.ok(run.attached)
    fly(run, 720)
    assert.ok(distance(run.tug, dock) <= dock.radius)
    assert.equal(run.bank.size, 1)
    assert.equal(run.attached, false)
  }
  route(s)
  assert.equal(s.result, 'paid')
  const repeat = reset(s)
  route(repeat)
  assert.deepEqual(repeat, { ...s, result: 'practice' })
  assert.equal(s.bank.size, 1)
})

test('empty pass and mid-flight reset do not settle cargo', () => {
  const s = sector()
  fly(s, 360)
  assert.ok(s.tug.y > dock.y)
  assert.deepEqual(reset(s), sector())
})

test('launch route pays once, including after returning to practice', () => {
  let s = sector()
  for (const expected of ['paid', 'practice']) {
    latch(s)
    fly(s, 180)
    latch(s)
    assert.ok(eligible(s))
    latch(s)
    fly(s, 480)
    assert.equal(s.result, expected)
    assert.deepEqual([...s.bank], [s.id])
    latch(s)
    assert.equal(s.attached, false)
    s = reset(s)
  }
})

test('reset clears loaded motion, heading and strain', () => {
  const s = sector()
  latch(s)
  fly(s, 150)
  fly(s, 10, -1)
  assert.deepEqual(reset(s), sector())
})
