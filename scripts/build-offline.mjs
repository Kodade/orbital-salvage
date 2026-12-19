import { createHash } from 'node:crypto'
import { relative } from 'node:path'
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'

copyFileSync('node_modules/three/LICENSE', 'dist/THREE-LICENSE.txt')

const html = readFileSync('dist/index.html', 'utf8')
const registration = `<script>
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/orbital-salvage-sw.js').catch(() => {})
      }
    </script>`
writeFileSync('dist/index.html', html.replace('</body>', registration + '\n  </body>'))

// Hash the final HTML and every emitted file, including unhashed public assets.
const assets = {}
for (const entry of readdirSync('dist', { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue
  const file = entry.parentPath + '/' + entry.name
  const path = '/' + relative('dist', file).replaceAll('\\', '/')
  assets[path] = 'sha256-' + createHash('sha256').update(readFileSync(file)).digest('base64')
}
const manifest = JSON.stringify(assets, Object.keys(assets).sort(), 2)
const worker = readFileSync('scripts/offline-worker.js', 'utf8')
const version = createHash('sha256').update(manifest).update(worker).digest('hex')
writeFileSync('dist/orbital-salvage-sw.js',
  `const version = "${version}"\nconst assets = ${manifest}\n\n${worker}`)
