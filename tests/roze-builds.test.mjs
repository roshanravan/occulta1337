import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildRozeDataset } from '../tools/build_roze_dataset.mjs'
import { compareBuilds, computeWeightedFtk, filterMovingAds, filterRozeBuilds } from '../assets/roze-explorer.mjs'
import { composeLocalAnswer } from '../assets/concierge-rag.mjs'

const rawDisk = readFileSync('data/roze-builds-2.1.3.0.json', 'utf8')
const dataset = JSON.parse(rawDisk)
const knowledgeIndex = JSON.parse(readFileSync('data/occulta-knowledge-index.json', 'utf8'))

test('ROZE 2.1.3.0 dataset matches deterministic parser, uses LF endings, and carries full provenance', () => {
  const fresh = buildRozeDataset()
  assert.deepEqual(dataset, fresh)
  assert.equal(rawDisk.includes('\r'), false, 'roze-builds-2.1.3.0.json must use LF line endings')
  assert.equal(rawDisk.includes('\\r'), false, 'roze-builds-2.1.3.0.json must not contain escaped CRs')

  assert.equal(dataset.provenance.source, 'ROZE Data-Optimized Weapon Builds (made for Enders)')
  assert.match(dataset.provenance.patchBaseline, /2\.1\.3\.0/)
  assert.match(dataset.provenance.upstreamSimReference, /raymdl\/BF6-Weapon-Analyzer/)
  assert.match(dataset.provenance.licensingNote, /Sym\.gg/i)
  assert.equal(dataset.testConditions.tickRateHz, 60)
  assert.equal(dataset.testConditions.attemptsPerStance, 100000)

  assert.equal(dataset.movingSpreadSummary.length, 9)
  assert.equal(dataset.movingAdsByWeapon.length, 45)
  assert.equal(dataset.ftkTables.length, 54)
  assert.equal(dataset.builds.length, 55)
  assert.equal(dataset.featuredComparisons.length, 7)

  for (const row of dataset.ftkTables) {
    for (const d of ['10', '20', '30', '40', '60', '75']) {
      assert.ok(row.distances[d], `Missing FTK distance ${d} for ${row.weapon}`)
    }
  }
})

test('strafe-slider weighting weights kill rates by attempts and mean FTK by successful kills', () => {
  // Verify against ROZE doc benchmark: SOR-556 at 75 m (still 43.0f @ 89%, strafe 56.0f @ 64%) -> 808 ms at 50/50
  const sor = dataset.ftkTables.find(r => r.weapon === 'SOR-556')
  const at50 = computeWeightedFtk(sor.distances['75'], 50)
  assert.equal(Number(at50.killPct.toFixed(1)), 76.5)
  assert.ok(Math.abs(at50.meanMs - 807.3) < 1.0, `Expected ~807.3ms (doc ~808ms), got ${at50.meanMs}`)

  // 0% strafe == pure stationary; 100% strafe == pure strafing
  const at0 = computeWeightedFtk(sor.distances['75'], 0)
  assert.equal(at0.meanFrames, 43.0)
  assert.equal(at0.killPct, 89)
  const at100 = computeWeightedFtk(sor.distances['75'], 100)
  assert.equal(at100.meanFrames, 56.0)
  assert.equal(at100.killPct, 64)

  // Verify B36A4 at 40m at 30% strafing: killPct = 0.7*93 + 0.3*89 = 91.8%
  const b36 = dataset.ftkTables.find(r => r.weapon === 'B36A4')
  const at30 = computeWeightedFtk(b36.distances['40'], 30)
  assert.equal(Number(at30.killPct.toFixed(2)), 91.8)
  const expectedFrames = (0.7 * 93 * 31.8 + 0.3 * 89 * 36.0) / (0.7 * 93 + 0.3 * 89)
  assert.ok(Math.abs(at30.meanFrames - expectedFrames) < 1e-9)
})

test('ROZE build filters, moving-ADS filters, and side-by-side comparison work accurately', () => {
  const smgs = filterRozeBuilds(dataset.builds, { weaponClass: 'SMGs' })
  assert.equal(smgs.length, 12)
  const pp19 = filterRozeBuilds(dataset.builds, { weaponClass: 'All', query: 'PP-19 Synthetic Tip' })
  assert.ok(pp19.length >= 1 && pp19.some(b => b.name === 'PP-19'))
  const rpk74 = filterRozeBuilds(dataset.builds, { weaponClass: 'LMGs', query: 'RPK-74M Alloy Vertical' })
  assert.equal(rpk74.length, 1)
  assert.equal(rpk74[0].name, 'RPK-74M')

  const akMoving = filterMovingAds(dataset.movingAdsByWeapon, { query: 'AK-205' })
  assert.equal(akMoving.length, 1)
  assert.equal(akMoving[0].byRange['60'].spread032Pct, 60.3)
  assert.equal(akMoving[0].byRange['60'].spread022Pct, 72.9)
  assert.equal(akMoving[0].byRange['60'].gainPp, 12.6)

  const ftkById = new Map(dataset.ftkTables.map(r => [r.id, r]))
  const m4 = dataset.builds.find(b => b.id === 'carbines-m4a1')
  const ak = dataset.builds.find(b => b.id === 'carbines-ak-205')
  const cmp = compareBuilds(m4, ak, ftkById, 50)
  assert.equal(cmp.rpmDelta, 180)
  assert.equal(cmp.adsDelta, 0)
  assert.equal(cmp.spreadDelta, 0.09)
  const d40 = cmp.distances.find(x => x.distance === '40')
  assert.ok(d40.b.meanMs < d40.a.meanMs, 'AK-205 should be faster than M4A1 at 40m (50/50 split)')
  assert.ok(d40.b.killPct > d40.a.killPct, 'AK-205 should have higher kill % than M4A1 at 40m')
})

test('OCCULTA AI Concierge answers ROZE 2.1.3.0 build, moving spread, and FTK queries with citations and caveats', () => {
  const spreadAns = composeLocalAnswer('How much does ROZE 2.1.3.0 moving spread 0.32 vs 0.22 improve hitrate?', knowledgeIndex)
  assert.equal(spreadAns.gated, false)
  assert.match(spreadAns.answer, /0\.32°|0\.22°/)
  assert.match(spreadAns.answer, /2\.1\.3\.0/)
  assert.match(spreadAns.answer, /Caveat:.*omits tracking|Caveat:.*2\.1\.3\.0/i)
  assert.ok(spreadAns.citations.some(c => c.sourceFile === 'data/roze-builds-2.1.3.0.json'))

  const cmpAns = composeLocalAnswer('Compare M4A1 vs AK-205 in ROZE 2.1.3.0 builds', knowledgeIndex)
  assert.equal(cmpAns.gated, false)
  assert.match(cmpAns.answer, /M4A1|AK-205/)
  assert.ok(cmpAns.citations.some(c => c.sourceFile === 'data/roze-builds-2.1.3.0.json'))

  // Ensure general gated Sym.gg / ELR-40 exact stat refusal remains strictly enforced
  const refused = composeLocalAnswer('What are ELR-40 exact TTK and damage stats?', knowledgeIndex)
  assert.equal(refused.gated, true)
  assert.equal(refused.gateCode, 'weapon_stats_unverified')
})
