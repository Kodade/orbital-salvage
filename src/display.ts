import { dt, type Flight } from './game/flight.ts'

// Sample every physics tick, even when several ticks share a rendered frame.
export function warningTicks(remaining: number, game: Flight) {
  if (!game.attached) return 0
  return game.strain >= 0.85 ? Math.ceil(1 / dt) : Math.max(0, remaining - 1)
}

type Point = { x: number, y: number }

export function edgePointer(x: number, y: number, width: number, height: number, dock?: Point) {
  if (x > 12 && x < width - 12 && y > 72 && y < height - 80) return
  const dx = x - width / 2, dy = y - height / 2
  const project = (inset: number) => {
    const factor = Math.min(
      (width / 2 - 24 - inset) / Math.abs(dx),
      (height / 2 - 100 - inset) / Math.abs(dy),
    )
    return { x: width / 2 + dx * factor, y: height / 2 + dy * factor, angle: Math.atan2(dy, dx) }
  }
  const point = project(0)
  // Keep the cargo on its bearing, one chevron plus clearance inside the dock edge.
  return dock && Math.hypot(point.x - dock.x, point.y - dock.y) < 32 ? project(32) : point
}
