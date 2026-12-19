import { warningTicks } from './display.ts'
import { distance, dock, dt, aim, capacity, lowFuel, drop, fire, target, latch, reset, sector, step } from './game/flight.ts'
import { draw, pose, resize } from './view.ts'
import { power, signal, startAudio, toggleMute } from './audio.ts'

const get = (id: string) => document.getElementById(id)!
const home = document.querySelector('main')!
const dialog = document.querySelector('dialog')!
const keys = new Set<string>()
let game = sector()
let previous = pose(game)
let warning = 0, startingCredits = 0
let running = false, pending = 0
let last = 0, elapsed = 0, flashUntil = 0

function objective() {
  if (game.drone.disabled) return '✓ Drone disabled · Dock amber'
  if (!game.rock.cut && distance(game.tug, game.rock) < 14) {
    return aim(game).hit ? 'On target · Space to cut' : 'Aim at the rock · Space to fire'
  }
  if (game.rock.cut && distance(game.tug, game.drone) < 12) return 'Swing cargo into the red drone'
  return game.attached ? 'Dock inside the amber ring' : 'Follow blue to cargo'
}

function instruments() {
  const { tug, attached, strain } = game
  const angle = Math.atan2(dock.x - tug.x, dock.y - tug.y)
  get('bearing').style.transform = 'rotate(' + angle + 'rad)'
  get('range').textContent = Math.round(distance(tug, dock)) + ' m'
  const mass = game.pieces.reduce((sum, p) => sum + (game.towed.has(p.id) ? p.mass : 0), 0)
  get('mass').textContent = mass + ' t'
  const fuel = Math.ceil(100 * game.fuel / capacity)
  const bars = Math.ceil(fuel / 10)
  get('fuel').textContent = '▰'.repeat(bars) + '▱'.repeat(10 - bars) + ' ' + fuel + '%'
    + (game.fuel <= lowFuel ? ' Low fuel' : '')
  get('tank').classList.toggle('warn', game.fuel <= lowFuel)
  get('mission').textContent = objective()
  const next = target(game)
  get('credits').textContent = game.bank.size * 100 + ' cr'
  const filled = Math.ceil(strain * 6)
  const load = '▰'.repeat(filled) + '▱'.repeat(6 - filled)
  get('action').classList.toggle('warn', warning > 0)
  const action = next ? 'E Attach ' + next.mass + ' t' : attached ? 'E Drop all' : 'Find cargo'
  const prompt = action + (next && attached ? ' · X Drop' : '')
    + (attached ? '\n' + load + (warning > 0 ? ' ↔ High strain' : '') : '')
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
  const failed = game.result === 'empty'
  const earned = game.bank.size * 100 - startingCredits
  get('status').textContent = failed ? 'Out of fuel' : game.result ? 'Docked' : help ? 'Flight controls' : 'Paused'
  get('detail').textContent = failed ? 'Unbanked cargo lost. Station credits safe. R to retry.' : game.result
    ? game.result === 'paid' ? 'Cargo banked · +' + earned + ' cr' : 'Already banked · +0 cr'
    : 'Aim at the rock and fire. Attach one blue target at a time. Swing a moving load into the drone and dock inside the amber ring.'
  get('keys').textContent = game.result ? '' :
    'W thrust · A/D turn · Space fire · E attach/drop · X drop all · H instruments · M sound · R reset · Esc pause/resume · ? help'
  get('resume').hidden = !!game.result
  dialog.showModal()
}

function resume() {
  if (game.result || running) return
  dialog.close()
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
  startAudio()
  last = performance.now()
  running = true
  pending = requestAnimationFrame(frame)
}

function restart() {
  game = reset(game)
  startingCredits = game.bank.size * 100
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
    const fuel = game.fuel, active = !game.drone.disabled
    step(game, thrust, turn)
    if (fuel > lowFuel && game.fuel <= lowFuel) signal('fuel')
    if (active && game.drone.disabled) signal('hit')
    warning = warningTicks(warning, game)
    elapsed -= dt
  }
  power(thrust)
  draw(game, previous, elapsed / dt, thrust, now < flashUntil)
  instruments()
  if (game.result) {
    if (game.result !== 'empty') signal('dock')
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
get('mute').onclick = event => {
  if (event.detail) get('mute').blur()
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
  const firing = running && key === 'Space' && !get('hud').contains(event.target as Node)
  if (key === 'Escape' || firing) event.preventDefault()
  if (event.repeat) return
  if (key === 'Escape') running ? pause() : resume()
  if (key === 'KeyR') restart()
  if (!running) return
  if (key === 'KeyH') get('hud').hidden = !get('hud').hidden
  if (key === 'KeyM') get('mute').click()
  if (key === 'Slash') pause(true)
  if (firing) fire(game)
  if (key === 'KeyX') drop(game)
  if (key === 'KeyE') {
    const attached = latch(game)
    warning = 0
    if (attached) {
      flashUntil = performance.now() + 140
      signal('latch')
    }
  }
  if (['KeyA', 'KeyD', 'KeyW'].includes(key)) keys.add(key)
})
