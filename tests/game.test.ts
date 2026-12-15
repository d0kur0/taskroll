import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addPlayers, draw, landing, limit, sector } from '../src/game.ts'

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

test('wheel stops centered under the pointer for every participant from any previous result', () => {
  for (let count = 1; count <= limit; count++) {
    for (let previous = 0; previous < count; previous++) {
      const start = 360 * previous / count
      for (let index = 0; index < count; index++) {
        const angle = landing(start, count, index)
        assert.ok(angle >= start + 2160 && angle <= start + 2520)
        assert.equal(sector(angle, count), index)
        assert.equal(sector(angle - 179 / count, count), index)
        assert.equal(sector(angle + 179 / count, count), index)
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
