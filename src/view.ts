import * as T from 'three'
import { dock, eligible, distance, reach, type Flight } from './game/flight.ts'

const gold = 0xffb523, steel = 0x817797, black = 0x20182e, white = 0xfff1d5
const scene = new T.Scene()
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 100)
const renderer = new T.WebGLRenderer({ canvas: document.querySelector('#world')!, alpha: true, antialias: true })
const overlay = document.querySelector<HTMLCanvasElement>('#markers')!
const pen = overlay.getContext('2d')!
const planet = document.querySelector<HTMLElement>('#planet')!
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const sun = new T.DirectionalLight(0xfff1db, 2.4)
sun.position.set(-4, 6, 8)
scene.add(sun, new T.AmbientLight(0xd2caff, 1.65))

const cube = new T.BoxGeometry()
function plate(parent: T.Group, color: number, x: number, y: number, z: number,
  w: number, h: number, lit = false) {
  const material = lit ? new T.MeshBasicMaterial({ color }) : new T.MeshStandardMaterial({ color })
  const mesh = new T.Mesh(cube, material)
  mesh.scale.set(w, h, 0.14)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

function assembly(w: number, h: number) {
  const group = new T.Group()
  const shade = plate(group, 0x0b0617, 0.18, -0.18, -0.4, w, h, true)
  shade.material.transparent = true
  shade.material.opacity = 0.62
  scene.add(group)
  return group
}

const tug = assembly(1.8, 1.9)
const pod = assembly(1.55, 1.85)
const station = assembly(8, 1)
station.position.set(dock.x, dock.y, -2)
station.children[0].position.y = 3.3
plate(station, black, 0, 3.5, 0, 8, 1)
plate(station, steel, 0, 3.5, 0.1, 6, 0.5)
plate(station, white, 0, 3.3, 0.2, 3, 0.12, true)
const ring = new T.Mesh(new T.RingGeometry(dock.radius - 0.07, dock.radius, 80),
  new T.MeshBasicMaterial({ color: gold }))
station.add(ring)
plate(tug, black, 0, 0, 0, 1.3, 2)
plate(tug, gold, 0, 0.34, 0.2, 1.12, 1.54)
plate(tug, black, 0, 0.5, 0.4, 0.86, 0.58)
plate(tug, 0xa0e7ff, 0, 0.62, 0.6, 0.65, 0.2, true)
plate(tug, steel, 0, -0.65, 0.3, 0.6, 0.45)
plate(pod, black, 0, 0, 0, 1.52, 1.88)
plate(pod, steel, 0, 0, 0.2, 1.3, 1.45)
plate(pod, black, 0, 0, 0.4, 0.62, 1.4)
const jets = [-1, 1].map(side => {
  plate(tug, gold, side * 0.77, -0.26, 0.1, 0.44, 1.12)
  plate(tug, white, side * 0.77, -0.18, 0.3, 0.44, 0.16)
  plate(tug, black, side * 0.77, -0.87, 0.2, 0.5, 0.35)
  plate(pod, 0xdd7840, 0, side * 0.56, 0.6, 1.6, 0.24)
  plate(pod, white, side * 0.54, 0, 0.6, 0.13, 0.7)
  plate(station, 0x130d20, side * 3.65, 0, 0, 1.4, 7)
  for (let i = -3; i <= 3; i++) {
    plate(station, steel, side * 3.75, i, 0.2, 1, 0.82)
    plate(station, black, side * 3.8, i, 0.4, 0.5, 0.38)
    plate(station, gold, side * 3.2, i, 0.4, 0.24, 0.54, true)
  }
  for (let i = 0; i < 7; i++) {
    plate(station, gold, side * 2.8, -3.5 - i * 1.45, 0, 0.19, 0.45, true)
  }
  return plate(tug, 0xbca5ff, side * 0.77, -1.2, 0, 0.29, 0.4, true)
})

// Tile a fixed star field beneath the planet without adding per-frame draw calls.
const stars = document.createElement('canvas')
stars.width = stars.height = 512
const sky = stars.getContext('2d')!
for (let i = 1; i <= 200; i++) {
  const size = i % 13 === 0 ? 2 : 1
  sky.fillStyle = i % 3 ? '#d9cdff66' : '#fff1d599'
  sky.fillRect((Math.sin(i * 17) * 10000 % 1 + 1) * 512 % 512, (i * 197) % 512, size, size)
}
const flight = document.querySelector<HTMLElement>('#flight')!
flight.style.backgroundImage = 'url(' + stars.toDataURL() + '), ' + getComputedStyle(flight).backgroundImage

let scale = 20
export function resize() {
  const ratio = Math.min(2, devicePixelRatio)
  renderer.setPixelRatio(ratio)
  renderer.setSize(innerWidth, innerHeight, false)
  overlay.width = innerWidth * ratio
  overlay.height = innerHeight * ratio
  pen.setTransform(ratio, 0, 0, ratio, 0, 0)
  scale = Math.min(24, innerWidth / 17, innerHeight / 29)
  camera.right = innerWidth / (2 * scale)
  camera.left = -camera.right
  camera.top = innerHeight / (2 * scale)
  camera.bottom = -camera.top
  camera.updateProjectionMatrix()
}

export function pose(s: Flight) {
  return { x: s.tug.x, y: s.tug.y, cx: s.cargo.x, cy: s.cargo.y, heading: s.heading }
}

function pointer(x: number, y: number, color: string) {
  if (x > 12 && x < innerWidth - 12 && y > 72 && y < innerHeight - 80) return
  const dx = x - innerWidth / 2, dy = y - innerHeight / 2
  const factor = Math.min(
    (innerWidth / 2 - 24) / Math.abs(dx),
    (innerHeight / 2 - 100) / Math.abs(dy),
  )
  if (factor >= 1) return
  pen.save()
  pen.translate(innerWidth / 2 + dx * factor, innerHeight / 2 + dy * factor)
  pen.rotate(Math.atan2(dy, dx))
  pen.fillStyle = color
  pen.beginPath()
  pen.moveTo(12, 0)
  pen.lineTo(-6, 10)
  pen.lineTo(-2, 0)
  pen.lineTo(-6, -10)
  pen.fill()
  pen.restore()
}

export function draw(s: Flight, prev: ReturnType<typeof pose>, alpha: number, thrust: boolean, glint: boolean) {
  const mix = (a: number, b: number) => a + (b - a) * alpha
  const x = mix(prev.x, s.tug.x), y = mix(prev.y, s.tug.y)
  const cx = mix(prev.cx, s.cargo.x), cy = mix(prev.cy, s.cargo.y)
  const heading = mix(prev.heading, s.heading)
  tug.position.set(x, y, 2)
  tug.rotation.z = -heading
  pod.position.set(cx, cy, 0)
  pod.visible = !s.result
  for (const jet of jets) {
    jet.scale.y = thrust ? 1 : 0.32
    jet.position.y = -1 - jet.scale.y / 2
  }
  camera.position.set(x, y, 20)
  flight.style.backgroundPosition = reduced.matches ? '' : (-x * 3) + 'px ' + (y * 3) + 'px, center'
  planet.style.transform = reduced.matches ? '' : 'translate(' + (-x * 0.8) + 'px,' + (y * 0.8) + 'px)'
  renderer.render(scene, camera)
  pen.clearRect(0, 0, innerWidth, innerHeight)
  const px = (v: number) => innerWidth / 2 + (v - camera.position.x) * scale
  const py = (v: number) => innerHeight / 2 - (v - camera.position.y) * scale
  pointer(px(dock.x), py(dock.y), '#ffb523')
  if (!s.attached && !s.result) pointer(px(cx), py(cy), '#a0e7ff')
  const u = px(cx), v = py(cy)
  if (s.attached) {
    const a = x - Math.sin(heading), b = y - Math.cos(heading)
    const slack = Math.max(0, reach - distance({ x: a, y: b }, { x: cx, y: cy }))
    pen.beginPath()
    pen.moveTo(px(a), py(b))
    pen.quadraticCurveTo((px(a) + u) / 2 + slack * scale * 0.42, (py(b) + v) / 2, u, v)
    pen.lineWidth = 6
    pen.strokeStyle = '#110c1d'
    pen.stroke()
    pen.lineWidth = 3
    pen.strokeStyle = '#a0e7ff'
    pen.stroke()
  }
  if (s.attached || eligible(s)) {
    pen.strokeStyle = glint && !reduced.matches ? '#fff' : '#a0e7ff'
    pen.lineWidth = glint && !reduced.matches ? 4 : 2
    const r = scale * 1.2
    for (const side of [-1, 1]) {
      pen.beginPath()
      const inner = u + side * (s.attached ? 0 : r * 0.55)
      pen.moveTo(inner, v - r)
      pen.lineTo(u + side * r, v - r)
      pen.lineTo(u + side * r, v + r)
      pen.lineTo(inner, v + r)
      pen.stroke()
    }
  }
}
