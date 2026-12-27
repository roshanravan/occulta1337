import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CP07_SOURCE_AUDIT,
  WEAPON_SHEET_SCHEMA,
  applyAttachmentModifiers,
  buildFalloffPoints,
  evaluateWeaponConfig,
  validateWeaponSheetImport
} from '../assets/weapon-lab.mjs'

test('CP07 source audit explicitly gates all unverified or unlicensed external references', () => {
  assert.ok(CP07_SOURCE_AUDIT.length >= 4)
  for (const s of CP07_SOURCE_AUDIT) {
    assert.ok(s.url.startsWith('https://'), s.id)
    assert.match(s.gateStatus, /gated|reference-only/i, s.id)
  }
})

test('applyAttachmentModifiers clamps deltas safely and computes effective parameters', () => {
  const eff = applyAttachmentModifiers(
    { rpm: 600, velocity: 800, mag: 30, reload: 2.0 },
    { rpmDeltaPct: 10, velocityDeltaPct: 25, magDelta: 10, reloadDeltaPct: 10 }
  )
  assert.equal(eff.rpm, 660)
  assert.equal(eff.velocity, 1000)
  assert.equal(eff.mag, 40)
  assert.equal(Number(eff.reload.toFixed(2)), 2.2)

  const clamped = applyAttachmentModifiers({ rpm: 600, velocity: 800, mag: 5, reload: 2 }, { rpmDeltaPct: 999, magDelta: -999 })
  assert.equal(clamped.rpm, 900)
  assert.equal(clamped.mag, 1)
})

test('evaluateWeaponConfig computes TTK, STK, DPS, sustained DPS, mag kills, and projectile travel', () => {
  const ev = evaluateWeaponConfig({
    name: 'Manual Test Rifle',
    damage: 25,
    rpm: 600,
    mag: 30,
    reload: 2,
    velocity: 1000,
    targetHp: 100
  })
  assert.equal(ev.provenance, 'manual_user_observation')
  assert.equal(ev.shotsToKill, 4)
  assert.equal(ev.ttkMs, 300)
  assert.equal(ev.dps, 250)
  assert.equal(ev.magEliminations, 7)
  assert.equal(ev.travelMs.m50, 50)
  assert.equal(ev.travelMs.m100, 100)
  assert.ok(ev.sustainedDps > 150 && ev.sustainedDps < 200)
  assert.equal(evaluateWeaponConfig({ name: '', damage: 25, rpm: 600 }), null)
  assert.equal(evaluateWeaponConfig({ name: 'Bad', damage: 0, rpm: 600 }), null)
})

test('validateWeaponSheetImport accepts manual sheets and rejects non-manual provenance or invalid records', () => {
  const valid = validateWeaponSheetImport({
    schemaVersion: WEAPON_SHEET_SCHEMA,
    configs: [{ name: 'Range A', damage: 20, rpm: 750, mag: 30, reload: 2.1, velocity: 700 }]
  })
  assert.equal(valid.length, 1)
  assert.equal(validateWeaponSheetImport({ schemaVersion: 'wrong', configs: [] }), null)
  assert.equal(validateWeaponSheetImport({
    schemaVersion: WEAPON_SHEET_SCHEMA,
    configs: [{ name: 'Bad', provenance: 'sym_gg_scrape', damage: 20, rpm: 750 }]
  }), null)
})

test('buildFalloffPoints sorts discrete user measurements without interpolating unverified distances', () => {
  const pts = buildFalloffPoints([{ distance: 50, damage: 20 }, { distance: 10, damage: 25 }, { distance: -5, damage: 30 }], 600, 100)
  assert.equal(pts.length, 2)
  assert.equal(pts[0].distance, 10)
  assert.equal(pts[0].shotsToKill, 4)
  assert.equal(pts[1].distance, 50)
  assert.equal(pts[1].shotsToKill, 5)
  assert.equal(pts[1].ttkMs, 400)
})
