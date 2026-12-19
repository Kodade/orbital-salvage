import { warningTicks } from './display.ts'
import { distance, dock, dt, eligible, latch, reset, sector, step } from './game/flight.ts'
import { draw, pose, resize } from './view.ts'
import { power, signal, startAudio, toggleMute } from './audio.ts'

const get = (id: string) => document.getElementById(id)!
const home = document.querySelector('main')!
const dialog = document.querySelector('dialog')!
const keys = new Set<string>()
let game = sector()
let previous = pose(game)
let warning = 0
let running = false, pending = 0
let last = 0, elapsed = 0, flashUntil = 0

function instruments() {
  const { tug, attached, strain } = game
  const angle = Math.atan2(dock.x - tug.x, dock.y - tug.y)
  get('bearing').style.transform = 'rotate(' + angle + 'rad)'
  get('range').textContent = Math.round(distance(tug, dock)) + ' m'
  get('mass').textContent = (attached ? game.cargo.mass : 0) + ' t'
  get('credits').textContent = game.bank.size * 100 + ' cr'
  const filled = Math.ceil(strain * 6)
  const load = '▰'.repeat(filled) + '▱'.repeat(6 - filled)
  get('action').classList.toggle('warn', warning > 0)
  const prompt = attached
    ? 'E Drop · ' + load + (warning > 0 ? '\n↔ High strain' : '')
    : eligible(game) ? 'E Attach' : 'Find engine'
  if (get('action').textContent !== prompt) get('action').textContent = prompt
}

function stop() {
  running = false
  cancelAnimationFrame(pending)
  keys.clear()
  power(false)
}

function pause(help = false) {
  if (!running) return
  stop()
  get('status').textContent = game.result ? 'Docked' : help ? 'Flight controls' : 'Paused'
  get('detail').textContent = game.result
    ? game.result === 'paid' ? 'Engine banked · +100 cr' : 'Already banked · +0 cr'
    : 'Bring the attached engine into the amber ring. Blue points to loose cargo.'
  get('keys').textContent = game.result ? '' :
    'W thrust · A/D turn · E attach/drop · H instruments · M sound · R reset · Esc pause/resume · ? help'
  get('resume').hidden = !!game.result
  dialog.showModal()
}

function resume() {
  if (game.result || running) return
  dialog.close()
  startAudio()
  last = performance.now()
  running = true
  pending = requestAnimationFrame(frame)
}

function restart() {
  game = reset(game)
  previous = pose(game)
  elapsed = flashUntil = warning = 0
  keys.clear()
  get('hud').hidden = false
  resume()
}

function frame(now: number) {
  if (!running) return
  elapsed += Math.min(0.1, Math.max(0, (now - last) / 1000))
  last = now
  const thrust = keys.has('KeyW')
  const turn = Number(keys.has('KeyD')) - Number(keys.has('KeyA'))
  while (elapsed >= dt) {
    previous = pose(game)
    step(game, thrust, turn)
    warning = warningTicks(warning, game)
    elapsed -= dt
  }
  power(thrust)
  draw(game, previous, elapsed / dt, thrust, now < flashUntil)
  instruments()
  if (game.result) {
    signal(true)
    pause()
  } else pending = requestAnimationFrame(frame)
}

get('launch').onclick = () => {
  home.hidden = true
  get('flight').hidden = false
  resize()
  restart()
}
get('title').onclick = () => {
  dialog.close()
  get('flight').hidden = true
  home.hidden = false
  get('launch').focus()
}
get('mute').onclick = () => {
  const muted = toggleMute()
  get('mute').setAttribute('aria-label', muted ? 'Unmute' : 'Mute')
  document.querySelector('#mute use')!.setAttribute('href', '/icons/controls.svg#' + (muted ? 'muted' : 'sound'))
}
get('pause').onclick = () => pause()
get('help').onclick = () => pause(true)
get('resume').onclick = resume
get('reset').onclick = restart
dialog.oncancel = event => event.preventDefault()
window.addEventListener('blur', () => pause())
document.addEventListener('visibilitychange', () => { if (document.hidden) pause() })
window.addEventListener('resize', resize)
window.addEventListener('keyup', event => keys.delete(event.code))
window.addEventListener('keydown', event => {
  if (!home.hidden || event.ctrlKey || event.metaKey || event.altKey) return
  const key = event.code
  if (key === 'Escape') event.preventDefault()
  if (event.repeat) return
  if (key === 'Escape') running ? pause() : resume()
  if (key === 'KeyR') restart()
  if (!running) return
  if (key === 'KeyH') get('hud').hidden = !get('hud').hidden
  if (key === 'KeyM') get('mute').click()
  if (key === 'Slash') pause(true)
  if (key === 'KeyE') {
    latch(game)
    warning = 0
    if (game.attached) {
      flashUntil = performance.now() + 140
      signal(false)
    }
  }
  if (['KeyA', 'KeyD', 'KeyW'].includes(key)) keys.add(key)
})
