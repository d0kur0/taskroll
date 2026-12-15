import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activePlayers, addPlayers, angleAt, draw, editPlayers, limit, planSpin, sector } from '../src/game.ts'

test('paste, lowercase duplicates and full names', () => {
  const {added, skipped, invalid} = addPlayers([], ' Маша Петрова\r\n дима;Маша   Петрова, Дима\tСаша ')
  assert.deepEqual(added, [
    { name: 'Маша Петрова', id: 0 },
    { name: 'дима', id: 1 },
    { name: 'Саша', id: 2 }
  ])
  assert.equal(skipped, 2)
  assert.equal(invalid, false)
})

test('reuse free sprites without changing existing ones', () => {
  const current = [{ id: 1, name: 'Dora' }, { id: 3, name: 'Fred' }]
  const { added } = addPlayers(current, ', DORA, Tom, Jane, Sam,')
  assert.deepEqual(added.map(p => p.id), [0,2,4])
  assert.deepEqual(current.map(p => p.id), [1,3])
})

test('reject overlong or overflowing entries and report them', () => {
  const { added, skipped, invalid } = addPlayers([], [
    'x'.repeat(61),
    ...Array.from({ length: limit + 1 }, (_,i) => String(i))
  ].join('\n'))
  assert.equal(added.length, limit)
  assert.equal(skipped, 2)
  assert.equal(invalid, true)
  assert.equal(addPlayers(added, '0').invalid, false)
})

test('exclusions survive editing and reordering but do not transfer to new names', () => {
  const players = [{ name: 'Anya', id: 0, excluded: true }, { name: 'Том', id: 1 }]
  const { added } = editPlayers(players, 'Маша, ТОМ, anya')
  assert.deepEqual(activePlayers(added).map(p => p.name), ['Маша', 'ТОМ'])
  assert.equal(added[2].excluded, true)
  assert.equal(addPlayers(added, 'Anya').skipped, 1)
  assert.equal(activePlayers([players[0]]).length, 0)
  added[2].excluded = false
  assert.equal(activePlayers(added).length, 3)
})

test('both endings always land inside the preselected sector, even on a repeat', () => {
  for (let count = 1; count <= limit; count++) {
    for (let previous = 0; previous < count; previous++) {
      const start = (360 * previous + 97) / count
      for (let index = 0; index < count; index++) {
        for (const cross of [false, true]) {
          for (const variation of [0, 1]) {
            const spin = planSpin(start, count, index, cross, variation)
            const before = angleAt(spin, spin.brakingEndMs)
            const end = angleAt(spin, spin.durationMs)
            assert.equal(sector(before, count), cross ? (index + 1) % count : index)
            assert.equal(sector(end, count), index)
            assert.equal(sector(end + 1.5, count), index)
            assert.equal(sector(end - 1.5, count), index)
          }
        }
      }
    }
  }
})

test('gentle start, long braking and a slower forward finish without a jump', () => {
  for (const count of [2, 6, 32]) {
    for (const cross of [false, true]) {
      const spin = planSpin(100, count, 1, cross, .5)
      const { brakingEndMs, durationMs } = spin
      assert.ok(durationMs > 7800 && durationMs < 9100)
      assert.ok(durationMs - brakingEndMs >= 1750)
      assert.equal(angleAt(spin, -1), 100)
      assert.equal(angleAt(spin, durationMs + 1), spin.end)
      for (let t = 0; t <= durationMs; t += 10) {
        const speed = 100 * (angleAt(spin, t + 10) - angleAt(spin, t))
        assert.ok(speed >= 0 && speed <= (t < brakingEndMs ? 400 : 45))
      }
    }
  }
})

test('draw always returns a valid index, refuses empty or invalid rosters', () => {
  for (let count = 1; count <= limit; count++) {
    const index = draw(count)
    assert.ok(index >= 0 && index < count && Number.isInteger(index))
  }
  for (const size of [0, -1, 1.5, limit + 1, NaN]) assert.throws(() => draw(size), RangeError)
})
