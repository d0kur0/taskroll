export interface Player {
  name: string
  id: number
}

export interface Round extends Player {
  time: number
  task: string
}

export const limit = 32
export const demo: Player[] = ['Макс','Аня','Саня','Даша','Дима','Лёха'].map((name,id) => ({name, id}))

const normalize = (name: string): string => name.trim().replace(/\s+/gu, ' ').normalize()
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

export function landing(angle: number, count: number, winner: number): number {
  const target = 360 - (360 * winner / count)
  return angle + 6 * 360 + (target - angle % 360 + 360) % 360
}

export function sector(angle: number, count: number): number {
  return (count - Math.round((angle % 360) * count / 360)) % count
}
