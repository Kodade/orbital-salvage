import { sector, type Flight } from './flight.ts'

export const fresh = () => ({
  version: 1, run: 0, hard: false, closed: false, engine: false,
  credits: 0, paid: [] as string[],
})
export type Station = ReturnType<typeof fresh>
const first = (s: Station) => 17 + 2 * s.run
const seed = (s: Station) => first(s) + Number(s.hard)

export function launch(s: Station) {
  if (s.closed) throw new Error('Expedition closed')
  return sector(seed(s), new Set(s.paid), s.engine, s.hard)
}

export function settle(s: Station, flight: Flight) {
  if (s.closed || flight.seed !== seed(s) || flight.result !== 'paid') return s
  const paid = [...new Set([...s.paid, ...flight.bank])]
  const credits = s.credits + (paid.length - s.paid.length) * (s.hard ? 200 : 100)
  return credits === s.credits ? s : { ...s, paid, credits }
}

export type Action = 'buy' | 'advance' | 'cash' | 'next'
export function change(s: Station, action: Action): Station {
  if (s.closed) return action === 'next'
    ? { ...fresh(), run: s.run + 1, credits: s.credits, engine: s.engine } : s
  if (!s.paid.length) return s
  if (action === 'buy' && !s.engine && s.credits >= 100)
    return { ...s, credits: s.credits - 100, engine: true }
  if (action === 'advance' && !s.hard) return { ...s, hard: true }
  if (action === 'cash') return { ...s, closed: true }
  return s
}

// Past expeditions are sealed. Only the two current seeds can be flown again.
function valid(s: Station) {
  if (!Number.isSafeInteger(s.run) || s.run < 0 || s.run > 1e12 ||
      !Number.isSafeInteger(s.credits) || s.credits < 0 || s.credits % 100 ||
      [s.engine, s.hard, s.closed].some(v => typeof v !== 'boolean') ||
      !Array.isArray(s.paid) || s.paid.length > 6 || new Set(s.paid).size !== s.paid.length ||
      Object.keys(s).length !== Object.keys(fresh()).length) return false
  const count = (n: number) => ['engine', 'ore', 'core'].filter(id => s.paid.includes(n + '/' + id)).length
  const easy = count(first(s)), hard = count(first(s) + 1)
  if (easy + hard !== s.paid.length || (!s.hard && hard) || (!easy && (s.closed || s.hard))) return false
  const prior = s.credits + Number(s.engine) * 100 - easy * 100 - hard * 200
  return prior >= s.run * 100 && prior <= s.run * 900
}

export const saveKey = 'orbital-salvage.station'
export function checkpoint(storage: () => Pick<Storage, 'getItem' | 'setItem'>) {
  let station = fresh(), raw: string | null = null, warning = ''
  try {
    raw = storage().getItem(saveKey)
    if (raw !== null) {
      let data
      try { data = JSON.parse(raw) } catch { data = null }
      if (!data || typeof data !== 'object') warning = 'Damaged save preserved.'
      else if (data.version !== 1) warning = 'Unsupported save preserved.'
      else if (!valid(data)) warning = 'Invalid save preserved.'
      else station = data
    }
  } catch { warning = 'Storage unavailable.' }

  return {
    station,
    get notice() { return warning && warning + ' Progress in this tab only.' },
    // Caller holds the origin's Web Lock across the comparison and write.
    save(next: Station) {
      if (warning) return
      try {
        const store = storage()
        if (store.getItem(saveKey) !== raw) {
          warning = 'Station changed elsewhere. Reload to sync.'
          return
        }
        const value = JSON.stringify(next)
        store.setItem(saveKey, value)
        raw = value
      } catch { warning = 'Save failed. Previous checkpoint preserved.' }
    },
    unavailable() { warning ||= 'Safe saving unavailable.' },
  }
}
