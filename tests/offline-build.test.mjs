import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

// Standalone npm test can run before the first build. Acceptance builds first.
test('production worker installs the complete game and only serves game URLs', {
  skip: !existsSync('dist/index.html') && 'run npm run build first'
}, async () => {
  const script = '/orbital-salvage-sw.js'
  assert.ok(readFileSync('dist/index.html', 'utf8').includes(`register('${script}')`))
  assert.ok(!readFileSync('index.html', 'utf8').includes(script))

  const origin = 'https://game.example'
  const handlers = {}
  const installed = new Map()
  const deleted = []
  let current
  const cache = {
    addAll(requests) {
      for (const request of requests) installed.set(request.url, request.integrity)
    },
    match: path => installed.get(origin + path)
  }
  const old = 'orbital-salvage:build:old'
  runInNewContext(readFileSync('dist' + script, 'utf8'), {
    URL,
    Request: class extends Request {
      constructor(path, init) { super(new URL(path, origin), init) }
    },
    self: { location: { origin }, addEventListener(type, fn) { handlers[type] = fn } },
    caches: {
      async open(name) { current = name; return cache },
      async keys() { return [old, current, 'other-app'] },
      async delete(key) { deleted.push(key) }
    }
  })

  function lifecycle(type) {
    let completion
    handlers[type]({ waitUntil(promise) { completion = promise } })
    assert.ok(completion)
    return completion
  }
  await lifecycle('install')
  assert.match(current, /^orbital-salvage:build:[a-f0-9]{64}$/)
  const expected = new Map()
  for (const file of readdirSync('dist', { recursive: true })) {
    if (!statSync('dist/' + file).isFile() || '/' + file === script) continue
    const hash = createHash('sha256').update(readFileSync('dist/' + file)).digest('base64')
    expected.set(new URL(file, origin).href, 'sha256-' + hash)
  }
  assert.deepEqual(installed, expected)
  await lifecycle('activate')
  assert.deepEqual(deleted, [old])

  function serve(path, options = {}) {
    let response
    handlers.fetch({
      request: { method: 'GET', url: new URL(path, origin).href, headers: new Headers(), ...options },
      respondWith(value) { response = value }
    })
    return response
  }
  for (const [url, hash] of expected) assert.equal(await serve(url), hash)
  for (const path of ['/', '/index.html?flight=1']) {
    assert.equal(await serve(path, { mode: 'navigate' }), expected.get(origin + '/index.html'))
  }
  assert.equal(serve('/other', { mode: 'navigate' }), undefined)
  assert.equal(serve('https://other.example/index.html'), undefined)
  assert.equal(serve('/index.html', { method: 'POST' }), undefined)
  assert.equal(serve('/icons/controls.svg?v=2'), undefined)
})
