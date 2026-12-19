// The production build supplies version and assets. Let existing tabs finish
// on their current version before activating and retiring its cache.
const prefix = 'orbital-salvage:build:'
const name = prefix + version

self.addEventListener('install', event => {
  // Reject the whole install if a deployment serves files from different builds.
  const requests = Object.entries(assets).map(([path, integrity]) =>
    new Request(path, { cache: 'reload', integrity, redirect: 'error' }))
  event.waitUntil(caches.open(name).then(cache => cache.addAll(requests)))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith(prefix) && key !== name).map(key => caches.delete(key))
  )))
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/' && request.mode !== 'navigate') return

  const path = url.pathname === '/' ? '/index.html' : url.pathname
  if (!Object.hasOwn(assets, path)) return
  if (url.search && !(path === '/index.html' && request.mode === 'navigate')) return

  event.respondWith(caches.open(name).then(cache => cache.match(path))
    .catch(() => undefined).then(hit => hit || fetch(request)))
})
