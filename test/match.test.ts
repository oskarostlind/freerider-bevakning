import assert from 'node:assert/strict'
import { test } from 'node:test'
import { normalizeRoutes, type Route } from '../lib/hertz'
import { matches, type WatchCriteria } from '../lib/match'

const NOW = new Date('2026-12-08T12:00:00Z') // 13:00 i Stockholm

const luleaToBoden = {
  pickupLocationName: 'Luleå Airport',
  returnLocationName: 'Boden',
  routes: [
    {
      id: 101,
      pickupLocation: { name: 'Luleå Airport', geoLat: 65.544, geoLon: 22.122, city: 'Luleå' },
      returnLocation: { name: 'Hertz Boden', geoLat: 65.825, geoLon: 21.689 },
      availableAt: '2026-12-10T08:00:00',
      latestReturn: '2026-12-12T18:00:00',
      expireTime: '2026-12-12T18:00:00',
      carModel: 'Volvo XC40',
      distance: 36.4,
      travelTime: 35,
    },
  ],
}

const route = (): Route => normalizeRoutes([luleaToBoden])[0]

const watch = (w: Partial<WatchCriteria>): WatchCriteria => ({
  from_label: null, from_lat: null, from_lon: null, from_radius_km: null,
  to_label: null, to_lat: null, to_lon: null, to_radius_km: null,
  date_from: null, date_to: null, car_query: null,
  ...w,
})

const fromLulea = { from_label: 'Luleå', from_lat: 65.584, from_lon: 22.155 }

test('normalizeRoutes plattar ut och tål saknade fält', () => {
  const r = route()
  assert.equal(r.id, '101')
  assert.equal(r.from.city, 'Luleå')
  assert.equal(r.to.city, '')
  assert.equal(r.distanceKm, 36)
  assert.deepEqual(normalizeRoutes([{ routes: [{ id: 1 }, null, 'x'] }, 42]).length, 1)
  assert.deepEqual(normalizeRoutes(null), [])
})

test('radie: inom och utanför', () => {
  assert.ok(matches(watch({ ...fromLulea, from_radius_km: 20 }), route(), NOW)) // ca 5 km
  assert.ok(!matches(watch({ from_label: 'Piteå', from_lat: 65.317, from_lon: 21.48, from_radius_km: 20 }), route(), NOW))
  assert.ok(matches(watch({ to_label: 'Boden', to_lat: 65.825, to_lon: 21.689, to_radius_km: 5 }), route(), NOW))
  assert.ok(!matches(watch({ to_label: 'Kalix', to_lat: 65.854, to_lon: 23.156, to_radius_km: 20 }), route(), NOW))
})

test('radie: faller tillbaka på namn när stationen saknar koordinater', () => {
  const r = route()
  r.to = { name: 'Hertz Boden', city: '', lat: null, lon: null }
  assert.ok(matches(watch({ to_label: 'Boden', to_lat: 65.825, to_lon: 21.689, to_radius_km: 5 }), r, NOW))
  assert.ok(!matches(watch({ to_label: 'Kiruna', to_lat: 67.856, to_lon: 20.225, to_radius_km: 5 }), r, NOW))
})

test('datum: överlapp och öppna intervall', () => {
  const m = (date_from: string | null, date_to: string | null) => matches(watch({ ...fromLulea, from_radius_km: 20, date_from, date_to }), route(), NOW)
  assert.ok(m('2026-12-09', '2026-12-10')) // slutar samma dag som resan börjar
  assert.ok(m('2026-12-12', null)) // börjar sista dagen
  assert.ok(m(null, '2026-12-11'))
  assert.ok(!m('2026-12-13', null)) // efter senaste återlämning
  assert.ok(!m(null, '2026-12-09')) // före tillgänglig
})

test('bilmodell: skiftlägesokänslig delsträng', () => {
  assert.ok(matches(watch({ ...fromLulea, car_query: 'volvo' }), route(), NOW))
  assert.ok(matches(watch({ ...fromLulea, car_query: 'XC4' }), route(), NOW))
  assert.ok(!matches(watch({ ...fromLulea, car_query: 'Tesla' }), route(), NOW))
})

test('utgångna resor matchar inte, otolkbar tid räknas som giltig', () => {
  const r = route()
  r.expireTime = '2026-12-08T12:59:00' // en minut före "nu" i Stockholm
  assert.ok(!matches(watch(fromLulea), r, NOW))
  r.expireTime = '2026-12-08T13:01:00'
  assert.ok(matches(watch(fromLulea), r, NOW))
  r.expireTime = 'inte ett datum'
  assert.ok(matches(watch(fromLulea), r, NOW))
})
