import { edgePointer } from './display.ts'
import * as T from 'three'
import { aim, dock, target, rockRadius, distance, reach, type Flight } from './game/flight.ts'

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
// Faceted ore with a bright cut seam and different exposed mineral bands.
function mineral(radius: number, color: number, seam: number) {
  const rock = assembly(radius * 1.5, radius * 1.5)
  const stone = new T.Mesh(new T.DodecahedronGeometry(radius),
    new T.MeshStandardMaterial({ color, flatShading: true }))
  stone.rotation.set(0.4, 0.25, 0.2)
  rock.add(stone)
  for (const side of [-1, 1]) {
    const vein = plate(rock, seam, side * radius * 0.12, side * radius * 0.34,
      radius, 0.14, radius * 0.76, true)
    vein.rotation.z = -0.48
  }
  plate(rock, seam, 0, 0, radius, radius * 0.55, 0.13, true)
  return rock
}
const asteroid = mineral(rockRadius, 0x978796, gold)
const loads = [pod, mineral(0.86, 0xb87852, white), mineral(1, 0x7361ab, 0xbca5ff)]
const drone = assembly(2.1, 1.1)
const alarm = 0xff756b
plate(drone, black, 0, 0, 0, 2.2, 0.48)
plate(drone, steel, 0, 0, 0.1, 1.1, 1.35)
plate(drone, black, 0, 0, 0.2, 0.95, 0.8)
const eye = new T.Mesh(new T.CircleGeometry(0.32, 20), new T.MeshBasicMaterial({ color: alarm }))
eye.position.z = 0.4
drone.add(eye)
const lights: T.Mesh<T.BufferGeometry, T.MeshBasicMaterial | T.MeshStandardMaterial>[] = [eye]
const scan = new T.Mesh(new T.CircleGeometry(2.5, 24, -Math.PI / 2 - 0.36, 0.72),
  new T.MeshBasicMaterial({ color: alarm, transparent: true, opacity: 0.18 }))
drone.add(scan)
for (const side of [-1, 1]) {
  plate(drone, black, side, 0, 0.1, 0.42, 1.65)
  lights.push(plate(drone, alarm, side, 0, 0.3, 0.21, 1.32, true))
  plate(drone, white, side, -0.72, 0.3, 0.32, 0.12)
}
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
  return { x: s.tug.x, y: s.tug.y, drone: s.drone.x,
    pieces: s.pieces.map(({ x, y }) => ({ x, y })), heading: s.heading }
}

function pointer(point: ReturnType<typeof edgePointer>, color: string) {
  if (!point) return
  pen.save()
  pen.translate(point.x, point.y)
  pen.rotate(point.angle)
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
  asteroid.visible = !s.rock.cut
  asteroid.position.set(s.rock.x, s.rock.y, 0)
  asteroid.rotation.z = reduced.matches ? 0 : s.ticks / 520
  drone.position.set(mix(prev.drone, s.drone.x), s.drone.y, -0.8)
  drone.rotation.z = s.drone.disabled ? -0.7 : Math.atan2(x - drone.position.x, drone.position.y - y)
  scan.visible = !s.drone.disabled
  for (const light of lights) light.material.color.setHex(s.drone.disabled ? steel : alarm)
  loads.forEach((mesh, i) => {
    const p = s.pieces[i]
    mesh.visible = !!p && !s.result
    if (!p) return
    const old = prev.pieces[i] ?? p
    mesh.position.set(mix(old.x, p.x), mix(old.y, p.y), 0)
  })
  const heading = mix(prev.heading, s.heading)
  tug.position.set(x, y, 2)
  tug.rotation.z = -heading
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
  if (s.storm) {
    const { x, y, radius } = s.storm
    pen.save()
    pen.strokeStyle = '#ff756b'
    pen.lineWidth = 3
    pen.setLineDash([6, 6])
    pen.beginPath()
    pen.moveTo(px(-7), py(y))
    pen.lineTo(px(7), py(y))
    pen.stroke()
    pen.setLineDash([])
    pen.translate(px(x), py(y))
    pen.scale(scale, scale)
    pen.lineWidth = 0.12
    pen.fillStyle = '#451f32cc'
    pen.beginPath()
    pen.arc(0, 0, radius, 0, 2 * Math.PI)
    pen.fill()
    pen.stroke()
    pen.fillStyle = '#ff756b'
    for (const [u, v, size] of [[-1, -1, .6], [.8, -.5, .9], [-.4, .9, 1], [1, 1, .4]]) {
      pen.save()
      pen.translate(u, v)
      pen.rotate(u)
      pen.fillRect(-size / 2, -size / 2, size, size)
      pen.restore()
    }
    pen.restore()
  }
  const home = edgePointer(px(dock.x), py(dock.y), innerWidth, innerHeight)
  pointer(home, '#ffb523')
  const shot = s.shot && s.ticks < s.shot.until ? s.shot : null
  const ray = shot ?? aim(s)
  // Keep a short sight after the cut so the pilot can line up for the tow.
  if (shot || distance(s.tug, s.rock) < 14) {
    pen.save()
    pen.strokeStyle = ray.hit ? '#ffb523' : '#fff1d5'
    pen.lineWidth = shot ? 4 : 2
    if (!shot) pen.setLineDash([3, 9])
    pen.beginPath()
    pen.moveTo(px(ray.from.x) + Math.sin(heading) * scale, py(ray.from.y) - Math.cos(heading) * scale)
    if (!shot && s.rock.cut) {
      pen.lineTo(px(x + Math.sin(heading) * 4), py(y + Math.cos(heading) * 4))
    } else pen.lineTo(px(ray.to.x), py(ray.to.y))
    pen.stroke()
    pen.restore()
  }
  const next = target(s)
  const closest = s.pieces.reduce((a, b) => distance(a, s.tug) < distance(b, s.tug) ? a : b)
  if (s.result) return
  for (const [i, p] of s.pieces.entries()) {
    const attached = s.towed.has(p.id)
    const { x: cx, y: cy } = loads[i].position
    const u = px(cx), v = py(cy)
    if (!attached && !s.attached && p === closest) pointer(edgePointer(u, v, innerWidth, innerHeight, home), '#a0e7ff')
    if (attached) {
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
    if (attached || p === next) {
      pen.strokeStyle = glint && !reduced.matches ? '#fff' : '#a0e7ff'
      pen.lineWidth = glint && !reduced.matches ? 4 : 2
      const r = scale * 1.2
      for (const side of [-1, 1]) {
        pen.beginPath()
        const inner = u + side * (attached ? 0 : r * 0.55)
        pen.moveTo(inner, v - r)
        pen.lineTo(u + side * r, v - r)
        pen.lineTo(u + side * r, v + r)
        pen.lineTo(inner, v + r)
        pen.stroke()
      }
    }
  }
}
