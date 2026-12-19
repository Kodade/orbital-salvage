import { test } from 'node:test'
import assert from 'node:assert/strict'
import { towAcceleration } from '../src/game/tow.ts'

test('doubling total mass halves acceleration at constant thrust', () => {
  assert.equal(towAcceleration(80, 10, 10), towAcceleration(80, 10, 0) / 2)
  assert.throws(() => towAcceleration(80, 0, 5), RangeError)
})
