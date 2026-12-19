import test from 'node:test'
import assert from 'node:assert/strict'
import { change, checkpoint, fresh, launch, settle } from '../src/game/station.ts'
import { drop, latch, reset, step } from '../src/game/flight.ts'

function fly(station, delay = 0) {
  const flight = launch(station)
  latch(flight)
  for (let i = 0; i < 2100 && !flight.result; i++) step(flight, i >= delay)
  return flight
}

const initial = fresh()
const first = fly(initial)
const banked = settle(initial, first)
const upgraded = change(banked, 'buy')
const crossing = change(upgraded, 'advance')

test('only a docked tow pays, and the purchase changes acceleration once', () => {
  for (const action of ['buy', 'advance', 'cash', 'next']) assert.equal(change(initial, action), initial)
  const loose = launch(initial)
  latch(loose)
  assert.equal(settle(initial, loose), initial)
  drop(loose)
  for (let i = 0; i < 1800; i++) step(loose, true)
  assert.equal(loose.result, 'empty')
  assert.equal(settle(initial, loose), initial)
  assert.equal(banked.credits, 100)
  assert.equal(settle(banked, first), banked)
  assert.equal(upgraded.credits, 0)
  assert.equal(change(upgraded, 'buy'), upgraded)
  assert.equal(fly(upgraded).result, 'practice')
  const stock = launch(banked), boost = launch(upgraded)
  for (let i = 0; i < 60; i++) {
    step(stock, true)
    step(boost, true)
  }
  assert.ok(Math.abs(boost.tug.vy / stock.tug.vy - 1.4) < 1e-10)
  assert.equal(boost.fuel, stock.fuel)
})

test('seeded crossing destroys a rushed tow, waiting clears it with either engine', () => {
  for (const s of [crossing, change(banked, 'advance')]) {
    const lost = fly(s)
    assert.equal(lost.result, 'wreck')
    assert.equal(lost.attached, false)
    assert.equal(settle(s, lost), s)
    assert.deepEqual(reset(lost), launch(s))
    assert.deepEqual(fly(s), lost)
    const haul = fly(s, 240)
    assert.equal(haul.result, 'paid')
    const paid = settle(s, haul)
    assert.equal(paid.credits, s.credits + 200)
    assert.deepEqual(paid.paid, ['17/engine', '18/engine'])
    assert.equal(settle(paid, fly(paid, 240)), paid)
  }
})

test('checkpoint round trips at each transition, cash-out seals old IDs', () => {
  let value = null
  const store = () => ({ getItem: () => value, setItem: (_, v) => { value = v } })
  const paid = settle(crossing, fly(crossing, 240))
  const closed = change(paid, 'cash')
  assert.throws(() => launch(closed))
  assert.equal(change(closed, 'cash'), closed)
  const next = change(closed, 'next')
  assert.equal(next.engine, true)
  assert.equal(next.credits, 200)
  assert.equal(launch(next).seed, 19)
  assert.equal(settle(next, first), next)
  for (const s of [initial, banked, upgraded, crossing, paid, closed, next, settle(next, fly(next))]) {
    checkpoint(store).save(s)
    assert.deepEqual(checkpoint(store).station, s)
    assert.equal(checkpoint(store).notice, '')
  }
})

test('damaged and incompatible checkpoints stay byte-for-byte intact', () => {
  for (const raw of ['', 'null', '{', '{}', ...[
    { version: 0 }, { version: 2 }, { hard: 'yes' }, { closed: true }, { credits: 100 },
    { run: -1 }, { paid: null }, { paid: ['18/core'] }, { paid: ['17/core', '17/core'] },
    { paid: ['17/fake'] }, { engine: true }, { credits: -100 }, { cargo: [] },
  ].map(fields => JSON.stringify({ ...initial, ...fields }))]) {
    let value = raw
    const file = checkpoint(() => ({ getItem: () => value, setItem: (_, v) => { value = v } }))
    assert.deepEqual(file.station, initial)
    assert.match(file.notice, /preserved/)
    file.save(banked)
    assert.equal(value, raw)
  }
})

test('storage errors and stale tabs cannot overwrite a checkpoint', () => {
  const fail = () => { throw new Error('denied') }
  assert.match(checkpoint(fail).notice, /unavailable/)
  let value = JSON.stringify(banked)
  const store = () => ({ getItem: () => value, setItem: (_, v) => { value = v } })
  const stale = checkpoint(store)
  const blocked = checkpoint(() => ({ ...store(), setItem: fail }))
  blocked.save(upgraded)
  assert.match(blocked.notice, /failed/)
  assert.deepEqual(checkpoint(store).station, banked)
  checkpoint(store).save(upgraded)
  stale.save(change(banked, 'cash'))
  assert.match(stale.notice, /elsewhere/)
  assert.deepEqual(checkpoint(store).station, upgraded)
})
