import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  SNAPSHOT_SCHEMA,
  fetchGameToolsPlayer,
  fetchGameToolsSeasonStatus,
  normalizePlayerStats,
  normalizeSeasonEvents,
  validateManualSnapshots
} from '../assets/player-stats.mjs'

test('normalizeSeasonEvents parses active GameTools BF6 season windows', () => {
  const events = normalizeSeasonEvents({
    events: [{ name: 'Season5', active: true, validUntil: { start: { value: 1791892800 }, end: { value: 1800359940 } } }]
  })
  assert.equal(events.length, 1)
  assert.equal(events[0].name, 'Season5')
  assert.equal(events[0].active, true)
  assert.equal(events[0].endUnix, 1800359940)
})

test('fetchGameToolsSeasonStatus handles ready, cache hit, offline stale, offline empty, and HTTP error states', async () => {
  const mockFetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ events: [{ name: 'Season5', active: true }] })
  })
  const ready = await fetchGameToolsSeasonStatus({ fetchImpl: mockFetch, isOnline: () => true, nowMs: () => 10000 })
  assert.equal(ready.state, 'ready')
  assert.equal(ready.events.length, 1)

  const cached = await fetchGameToolsSeasonStatus({
    fetchImpl: async () => { throw new Error('should not fetch') },
    isOnline: () => true,
    nowMs: () => 20000,
    cache: { season: { events: ready.events, fetchedAtMs: 10000 } }
  })
  assert.equal(cached.state, 'ready')
  assert.equal(cached.fromCache, true)

  const stale = await fetchGameToolsSeasonStatus({
    isOnline: () => false,
    nowMs: () => 99999999,
    cache: { season: { events: ready.events, fetchedAtMs: 10000 } }
  })
  assert.equal(stale.state, 'stale')

  const offlineEmpty = await fetchGameToolsSeasonStatus({ isOnline: () => false })
  assert.equal(offlineEmpty.state, 'offline')

  const err500 = await fetchGameToolsSeasonStatus({
    fetchImpl: async () => ({ ok: false, status: 503 }),
    isOnline: () => true
  })
  assert.equal(err500.state, 'unavailable')
})

test('fetchGameToolsPlayer handles 404, 429, offline, and valid responses without fabricating stats', async () => {
  const notFound = await fetchGameToolsPlayer({
    name: 'occulta1337',
    platform: 'ea',
    fetchImpl: async () => ({ ok: false, status: 404 }),
    isOnline: () => true
  })
  assert.equal(notFound.state, 'unavailable')
  assert.equal(notFound.stats, null)
  assert.equal(notFound.httpStatus, 404)

  const limited = await fetchGameToolsPlayer({
    name: 'occulta1337',
    fetchImpl: async () => ({ ok: false, status: 429 }),
    isOnline: () => true
  })
  assert.equal(limited.httpStatus, 429)

  const off = await fetchGameToolsPlayer({ name: 'occulta1337', isOnline: () => false })
  assert.equal(off.state, 'offline')

  const ok = await fetchGameToolsPlayer({
    name: 'TestPlayer',
    fetchImpl: async () => ({
      ok: true,
      status: 200,
      json: async () => ({ userName: 'TestPlayer', kills: 120, deaths: 80, killDeath: 1.5, killsPerMinute: 0.9, winPercent: '54%' })
    }),
    isOnline: () => true
  })
  assert.equal(ok.state, 'ready')
  assert.equal(ok.stats.killDeath, 1.5)
  assert.equal(normalizePlayerStats({ errors: ['Player not found'] }), null)
})

test('validateManualSnapshots enforces ISO date and non-negative numeric fields', () => {
  const valid = validateManualSnapshots({
    schemaVersion: SNAPSHOT_SCHEMA,
    snapshots: [{ label: 'Season 5', date: '2026-12-27', kills: 50, deaths: 30, assists: 20, objectives: 12 }]
  })
  assert.equal(valid.length, 1)
  assert.equal(validateManualSnapshots({ schemaVersion: SNAPSHOT_SCHEMA, snapshots: [{ label: 'Bad', date: 'not-a-date' }] }), null)
  assert.equal(validateManualSnapshots({ schemaVersion: SNAPSHOT_SCHEMA, snapshots: [{ label: 'Bad', date: '2026-12-27', kills: -1 }] }), null)
})
