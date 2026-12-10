import assert from 'node:assert/strict'
import { test } from 'node:test'
import { freshIds, nextSeen, parseState, sameIds, serializeState } from '../lib/poll-state'

test('första körningen: inget nytt, state = allt i flödet', () => {
  const { seen } = parseState(serializeState(null))
  assert.equal(seen, null)
  assert.deepEqual(freshIds(['2', '1'], seen), [])
  assert.deepEqual(nextSeen(['2', '1'], seen, []), ['1', '2'])
  assert.equal(sameIds(['1', '2'], seen), false)
})

test('trasig eller okänd body behandlas som första körningen', () => {
  for (const raw of ['', 'nej', '[]', '{"v":2,"seen":[1]}', '{"v":1,"seen":[{}]}', '{"v":1}']) {
    assert.equal(parseState(raw).seen, null, raw)
  }
})

test('nya resor upptäcks och sparas när de hanterats', () => {
  const { seen, updatedAt } = parseState('{"v":1,"seen":[1,2],"updatedAt":"2026-12-10T10:00:00.000Z"}')
  assert.equal(updatedAt, '2026-12-10T10:00:00.000Z')
  const current = ['1', '2', '3']
  const fresh = freshIds(current, seen)
  assert.deepEqual(fresh, ['3'])
  const next = nextSeen(current, seen, fresh)
  assert.deepEqual(next, ['1', '2', '3'])
  assert.equal(sameIds(next, seen), false)
})

test('delvis misslyckande: ohanterade resor ligger kvar som nya', () => {
  const seen = new Set(['1'])
  const current = ['1', '2', '3']
  assert.deepEqual(nextSeen(current, seen, ['2']), ['1', '2'])
  assert.deepEqual(freshIds(current, new Set(nextSeen(current, seen, ['2']))), ['3'])
  assert.deepEqual(nextSeen(current, seen, []), ['1'])
})

test('resor som lämnat flödet släpps', () => {
  const seen = new Set(['1', '2', '3'])
  const next = nextSeen(['2', '3'], seen, [])
  assert.deepEqual(next, ['2', '3'])
  assert.equal(sameIds(next, seen), false)
  assert.equal(sameIds(['1', '2', '3'], seen), true)
})

test('serialisering: tal som tal, övrigt som text', () => {
  const raw = serializeState(['70388', 'abc'], new Date('2026-12-10T12:00:00Z'))
  assert.equal(raw, '{"v":1,"seen":[70388,"abc"],"updatedAt":"2026-12-10T12:00:00.000Z"}')
  assert.deepEqual([...parseState(raw).seen!], ['70388', 'abc'])
})
