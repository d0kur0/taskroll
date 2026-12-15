export interface Player {
  name: string
  id: number
  excluded?: boolean
}

export interface Round extends Player {
  time: number
  task: string
}

export const limit = 32
export const demo: Player[] = ['Макс','Аня','Саня','Даша','Дима','Лёха'].map((name,id) => ({name, id}))

const normalize = (name: string): string => name.trim().replace(/\s+/gu, ' ').normalize()
export function activePlayers(players: Player[]): Player[] {
  return players.filter(player => !player.excluded)
}

// Keep exclusions attached to names even when the editor reorders or renumbers rows.
export function editPlayers(current: Player[], input: string): { added: Player[], invalid: boolean } {
  const excluded = new Set(current.filter(p => p.excluded).map(p => p.name.toLowerCase()))
  const { added, invalid } = addPlayers([], input)
  for (const player of added) {
    if (excluded.has(player.name.toLowerCase())) player.excluded = true
  }
  return { added, invalid }
}

export function addPlayers(current: Player[], input: string): { added: Player[], skipped: number, invalid: boolean } {
  const names = input.split(/[\r\n,;\t]+/).map(normalize).filter(Boolean)
  const used = new Set(current.map(p => p.name.toLowerCase()))
  const ids = new Set(current.map(p => p.id))
  const added: Player[] = []
  let invalid = false
  let id = 0
  for (const name of names) {
    if (used.has(name.toLowerCase())) continue
    if (used.size >= limit || name.length > 60) {
      invalid = true
      continue
    }
    used.add(name.toLowerCase())
    while (ids.has(id)) id++
    added.push({ name, id: id++ })
  }
  return { added, skipped: names.length - added.length, invalid }
}

// Reject the short tail of the 32-bit range so every sector is equally likely.
export function draw(size: number): number {
  if (!Number.isInteger(size) || size < 1 || size > limit) throw new RangeError('Bad roster size')
  const ceiling = Math.floor(2 ** 32 / size) * size
  const buffer = new Uint32Array(1)
  do { crypto.getRandomValues(buffer) } while (buffer[0] >= ceiling)
  return buffer[0] % size
}

export interface Spin {
  start: number
  approach: number
  end: number
  brakingEndMs: number
  durationMs: number
}

// Pick the winner first. Either creep into that sector or stop short of leaving it.
export function planSpin(start: number, count: number, winner: number,
  cross = draw(2) === 1, variation = Math.random()): Spin {
  const step = 360 / count
  const center = -step * winner
  const edge = center + (cross ? -step : step) / 2
  const runup = Math.min(32, step * .42)
  const clearance = runup * (.36 + .20 * variation)
  const near = count === 1 ? center : edge - runup
  const approach = start + 3 * 360 + ((near - start) % 360 + 360) % 360
  const end = count === 1 ? approach : approach + runup + (cross ? clearance : -clearance)
  const brakingEndMs = 6100 + 500 * variation
  const durationMs = brakingEndMs + (count === 1 ? 0 : 1750 + 650 * variation)
  return { start, approach, end, brakingEndMs, durationMs }
}

export function angleAt(spin: Spin, ms: number): number {
  const { start, approach, end, brakingEndMs, durationMs } = spin
  if (ms <= 0) return start
  if (ms >= durationMs) return end
  if (ms >= brakingEndMs) {
    const t = (ms - brakingEndMs) / (durationMs - brakingEndMs)
    return approach + (end - approach) * t * t * (3 - 2 * t)
  }
  // Integrate a trapezoidal speed profile: 10% acceleration, 20% cruise, 70% braking.
  const t = ms / brakingEndMs
  const distance = t < .1 ? t * t / .2
    : t < .3 ? t - .05
    : .6 - (1 - t) ** 2 / 1.4
  return start + (approach - start) * distance / .6
}

export function sector(angle: number, count: number): number {
  return (count - Math.round((angle % 360) * count / 360)) % count
}
