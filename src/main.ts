import { objective, warningTicks } from './display.ts'
import { distance, dock, dt, capacity, lowFuel, drop, fire, target, latch, sector, step } from './game/flight.ts'
import { change, checkpoint, launch, saveKey, settle, type Station } from './game/station.ts'
import { draw, pose, resize } from './view.ts'
import { power, signal, startAudio, toggleMute } from './audio.ts'

const get = (id: string) => document.getElementById(id)!
const home = document.querySelector('main')!
const dialog = document.querySelector('dialog')!
const keys = new Set<string>()
let game = sector()
let previous = pose(game)
const file = checkpoint(() => localStorage)
if (!navigator.locks) file.unavailable()
let station = file.station
let warning = 0, saving = false
let focusLosses = 0
let running = false, pending = 0
let last = 0, elapsed = 0, flashUntil = 0

function title() {
  const route = station.closed ? 'Cashed out' : station.hard
    ? 'Debris crossing · Dodge red debris or lose the tow · 200 cr/piece'
    : 'Cut the rock. Swing your haul through the drone. 100 cr/piece'
  get('brief').textContent = route + ' · ' + station.credits + ' cr banked'
  get('launchLabel').textContent = station.paid.length ? 'Visit station' : 'Launch tug'
  get('notice').textContent = file.notice
}
title()

async function commit(next: Station) {
  if (next === station || saving) return
  saving = true
  station = next
  try {
    if (!file.notice) await navigator.locks.request(saveKey, { ifAvailable: true }, lock => {
      if (lock) file.save(next)
      else file.unavailable()
    })
  } catch { file.unavailable() }
  saving = false
  title()
  get('credits').textContent = station.credits + ' cr'
  get('saveWarning').textContent = file.notice
}

function menu(atStation = true) {
  const { closed, hard, engine, credits, paid } = station
  get('station').hidden = !atStation || !paid.length
  get('inventory').textContent = credits + ' cr · ' + (engine ? 'Engine +40%' : 'Stock engine')
    + ' · ' + paid.length + ' paid'
  get('buy').hidden = closed || engine || credits < 100
  get('advance').hidden = get('risk').hidden = closed || hard
  get('cash').hidden = closed
  get('next').hidden = !closed
  get('reset').hidden = closed
  get('resetLabel').textContent = home.hidden ? 'Reset sector' : 'Launch tug'
  get('saveWarning').textContent = file.notice
  if (!dialog.open) dialog.showModal()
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
  get('mission').textContent = objective(game)
  const next = target(game)
  get('credits').textContent = station.credits + ' cr'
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

async function pause(help = false) {
  if (!running) return
  stop()
  const failed = game.result === 'empty' || game.result === 'wreck'
  const next = settle(station, game)
  const earned = next.credits - station.credits
  await commit(next)
  instruments()
  get('status').textContent = failed ? game.result === 'wreck' ? 'Debris impact' : 'Out of fuel'
    : game.result ? 'Docked' : help ? 'Flight controls' : 'Paused'
  get('detail').textContent = failed ? 'Unbanked cargo lost. Station credits safe. R to retry.' : game.result
    ? earned ? 'Cargo banked · +' + earned + ' cr' : 'Already banked · +0 cr'
    : 'Aim at the rock and fire. Attach each blue target. Swing the load into the drone and dock inside the amber ring.'
  if (station.hard) get('detail').textContent += ' Avoid the red circle. Wait for a gap · 200 cr/piece.'
  get('keys').textContent = game.result ? '' :
    'W thrust · A/D turn · Space fire · E attach/drop · X drop all · H instruments · M sound · R reset · Esc pause/resume · ? help'
  get('resume').hidden = !!game.result
  menu(!!game.result)
}

function resume() {
  if (saving || !home.hidden || station.closed || game.result || running) return
  dialog.close()
  if (document.activeElement instanceof HTMLButtonElement) document.activeElement.blur()
  startAudio()
  last = performance.now()
  running = true
  pending = requestAnimationFrame(frame)
}

function restart() {
  if (saving || station.closed) return
  home.hidden = true
  get('flight').hidden = false
  resize()
  game = launch(station)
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
    if (game.result === 'paid' || game.result === 'practice') signal('dock')
    pause()
  } else pending = requestAnimationFrame(frame)
}

function visit() {
  get('status').textContent = station.closed ? 'Cashed out' : 'Recovery station'
  get('detail').textContent = station.closed ? 'Expedition complete. Your balance and engine carry forward.'
    : station.hard ? 'Debris crossing · 200 cr/piece. Avoid the moving red circle or lose your tug and tow.'
    : 'Salvage field · 100 cr per new piece.'
  get('keys').textContent = ''
  get('resume').hidden = true
  menu()
}

get('launch').onclick = () => station.paid.length ? visit() : restart()
for (const action of ['buy', 'cash', 'advance', 'next'] as const) {
  get(action).onclick = async () => {
    if (saving) return
    const lossesBeforeSave = focusLosses
    const previousNotice = file.notice
    await commit(change(station, action))
    const launchRequested = action === 'advance' || action === 'next'
    if (launchRequested && focusLosses === lossesBeforeSave && file.notice === previousNotice) restart()
    else {
      visit()
      get(station.closed ? 'next' : 'reset').focus()
    }
  }
}
get('title').onclick = () => {
  if (saving) return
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
// A station save can outlast a switch away and back while flight is already stopped.
function loseFocus() {
  focusLosses++
  pause()
}

window.addEventListener('blur', loseFocus)
document.addEventListener('visibilitychange', () => { if (document.hidden) loseFocus() })
window.addEventListener('resize', resize)
window.addEventListener('keyup', event => keys.delete(event.code))
window.addEventListener('keydown', event => {
  if (saving || (!home.hidden && !dialog.open) || event.ctrlKey || event.metaKey || event.altKey) return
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
