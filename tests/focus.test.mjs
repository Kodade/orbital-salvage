import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
import test from 'node:test'
import { fresh } from '../src/game/station.ts'

// Exercise the real station handlers without loading WebGL or advancing a frame.
registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('/src/view.ts')) return {
      shortCircuit: true, format: 'module',
      source: 'export function pose() {} export function draw() {} export function resize() {}',
    }
    return nextLoad(url, context)
  },
})

for (const action of ['advance', 'next']) {
  for (const interruption of ['none', 'blur', 'hidden']) {
    test(`${action} checkpoint with ${interruption} during save`, async () => {
      const station = { ...fresh(), credits: 100, paid: ['17/engine'], closed: action === 'next' }
      let saved = JSON.stringify(station)
      const lock = Promise.withResolvers()
      Object.defineProperty(navigator, 'locks', { configurable: true, value: {
        request: (_, options, write) => lock.promise.then(write),
      } })
      const elements = new Map()
      function get(id) {
        if (!elements.has(id)) elements.set(id, {
          focus() {}, showModal() { this.open = true }, close() { this.open = false },
        })
        return elements.get(id)
      }
      Object.assign(globalThis, {
        localStorage: { getItem: () => saved, setItem: (_, value) => { saved = value } },
        window: new EventTarget(),
        document: Object.assign(new EventTarget(), {
          getElementById: get, querySelector: get, hidden: false, hasFocus: () => true,
        }),
        HTMLButtonElement: class {},
        requestAnimationFrame: () => 1,
      })
      await import(`../src/main.ts?${action}-${interruption}`)
      get('launch').onclick()
      const pending = get(action).onclick()
      if (interruption === 'blur') {
        window.dispatchEvent(new Event('blur'))
        window.dispatchEvent(new Event('focus'))
      } else if (interruption === 'hidden') {
        for (const hidden of [true, false]) {
          document.hidden = hidden
          document.dispatchEvent(new Event('visibilitychange'))
        }
      }
      lock.resolve({})
      await pending
      assert.deepEqual(JSON.parse(saved), action === 'advance'
        ? { ...station, hard: true } : { ...fresh(), run: 1, credits: 100 })
      assert.equal(get('dialog').open, interruption !== 'none')
      if (interruption !== 'none') {
        assert.equal(get('reset').hidden, false)
        get('reset').onclick()
        assert.equal(get('dialog').open, false)
      }
    })
  }
}
