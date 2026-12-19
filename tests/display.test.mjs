import assert from 'node:assert/strict'
import test from 'node:test'
import { edgePointer, objective, warningTicks } from '../src/display.ts'
import { dock, drop, dt, fire, latch, reset, sector, step } from '../src/game/flight.ts'

test('guidance follows the load before and after a drone strike', () => {
  const game = sector()
  assert.match(objective(game), /Aim at the rock/)
  game.heading = Math.PI / 4
  assert.match(objective(game), /On target/)
  fire(game)
  game.heading = 0
  assert.equal(objective(game), 'Follow blue to cargo')
  latch(game)
  assert.match(objective(game), /Swing cargo/)
  drop(game)
  assert.equal(objective(game), 'Follow blue to cargo')

  latch(game)
  game.drone.disabled = true
  assert.equal(objective(game), '✓ Drone disabled · Dock amber')
  drop(game)
  assert.equal(objective(game), '✓ Drone disabled · Follow blue')
  latch(game)
  assert.equal(objective(game), '✓ Drone disabled · Dock amber')
})

for (const [width, height] of [[360, 800], [1280, 720]]) {
  test('loose engine and dock retain distinct bearings at width ' + width, () => {
    const x = width / 2, y = height / 2
    assert.equal(edgePointer(x, y, width, height), undefined)
    for (const [dx, dy] of [[0, 2000], [2000, 0], [-2000, -1800]]) {
      const home = edgePointer(x + dx, y + dy, width, height)
      for (const offset of [0, -30]) {
        const cargo = edgePointer(x + dx + offset, y + dy, width, height, home)
        assert.ok(Math.hypot(home.x - cargo.x, home.y - cargo.y) >= 31.99)
        assert.equal(cargo.angle, Math.atan2(dy, dx + offset))
        assert.ok(Math.abs(Math.atan2(cargo.y - y, cargo.x - x) - cargo.angle) < 1e-10)
      }
    }
  })
}

test('a spike between paints holds the warning while strain decays', () => {
  const game = sector()
  latch(game)
  let warning = 0
  for (let i = 0; i < 120 && !warning; i++) {
    step(game, true)
    warning = warningTicks(warning, game)
  }
  assert.equal(warning * dt, 1)
  for (let i = 1; i <= 10; i++) {
    step(game)
    warning = warningTicks(warning, game)
  }
  assert.ok(game.strain < 0.85 && warning > 0)
  const remaining = warning
  for (let i = 1; i <= remaining; i++) {
    step(game)
    warning = warningTicks(warning, game)
    assert.equal(warning, remaining - i)
  }
  assert.equal(warning, 0)
})

test('drop, reset and banking end an active warning', () => {
  const game = sector()
  latch(game)
  latch(game)
  assert.equal(warningTicks(60, game), 0)
  latch(game)
  assert.equal(warningTicks(60, reset(game)), 0)
  game.tug.y += dock.y
  game.cargo.y += dock.y
  step(game)
  assert.equal(game.result, 'paid')
  assert.equal(warningTicks(60, game), 0)
})
