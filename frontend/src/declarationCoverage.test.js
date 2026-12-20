import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import cohort from './kozhikodeDeclarationScreening.json' with {type:'json'}
import alappuzha from './alappuzhaDeclarationScreening.json' with {type:'json'}
import {declarationCohort, reviewDeclarationCheckpoint} from './declarationCohort.js'
import {declarationCoverage} from './declarationCoverage.js'

test('screening covers the full notice selection and groups the unchanged repost', () => {
  const archive = JSON.parse(readFileSync(new URL('../../history/Kozhikode.json', import.meta.url), 'utf8'))
  const selected = archive.filter(({date, title}) => date >= '2024-01-01' && date <= '2025-12-31' &&
    /\b11\s*\(\s*1\s*\)|\bpreliminary notification\b/i.test(title))
  const screened = cohort.items.flatMap(({notice, duplicate}) => duplicate ? [notice, duplicate] : [notice])
  assert.deepEqual(screened.map(row => row.url).sort(), selected.map(row => row.url).sort())
  assert.equal(new Set(cohort.items.map(row => row.notice.sha256)).size, cohort.items.length)
  for (const {notice, duplicate} of cohort.items) {
    if (duplicate) assert.equal(notice.sha256, duplicate.sha256)
  }
})

test('outcome and observation coverage use independent denominators', () => {
  const rows = cohort.items.map(row => declarationCoverage(row, cohort.reviewedOn))
  assert.equal(rows.filter(row => row.outcome === 'On time').length, 1)
  assert.equal(rows.filter(row => row.outcome === 'Unresolved').length, 7)
  assert.equal(rows.filter(row => row.outcome === 'Excluded').length, 1)
  assert.equal(rows.filter(row => row.gazetteInput).length, 2)
  assert.equal(rows.filter(row => row.districtInput).length, 1)
  assert.equal(rows.filter(row => row.gazetteInput && ['On time','Late'].includes(row.outcome)).length, 0)
})

test('a declaration published before or on the checkpoint cannot be predicted', () => {
  const row = {
    originalDue: '2025-05-31',
    notice: {gazettedOn: '2024-06-01', listedOn: '2024-06-02'},
    observation: {gazettedOn: '2025-04-30', listedOn: '2025-05-01'},
    declaration: {gazettedOn: '2025-05-01', listedOn: '2025-05-05'},
  }
  assert.deepEqual(declarationCoverage(row, '2025-06-01'), {
    outcome: 'On time', checkpoint: '2025-05-01', gazetteInput: false, districtInput: false,
  })
})

test('Alappuzha title screening retains exclusions and does not treat a different Gazette as the outcome', () => {
  const archive = JSON.parse(readFileSync(new URL('../../history/Alappuzha.json', import.meta.url), 'utf8'))
  const selected = archive.filter(({date, title}) => date >= '2024-01-01' && date <= '2025-12-31' &&
    /\b11\s*\(\s*1\s*\)|\bpreliminary notification\b/i.test(title) &&
    !/exten[ds]|objection/i.test(title))
  assert.deepEqual(alappuzha.items.map(row => row.notice.url).sort(), selected.map(row => row.url).sort())
  const rows = alappuzha.items.map(row => declarationCoverage(row, alappuzha.reviewedOn))
  assert.equal(rows.filter(row => row.outcome === 'Excluded').length, 4)
  assert.deepEqual(rows.find(row => row.outcome !== 'Excluded'), {
    outcome: 'Unresolved', checkpoint: '2026-03-10', gazetteInput: false, districtInput: true,
  })
})

test('none of the three Idukki pilot labels can be evaluated at the fixed 30-day checkpoint', () => {
  const rows = declarationCohort.map(reviewDeclarationCheckpoint)
  const labeled = rows.filter(row => ['On time', 'Late'].includes(row.outcome))
  assert.equal(labeled.length, 3)
  assert.equal(labeled.filter(row => row.districtInput || row.gazetteInput).length, 0)
})
