import test from 'node:test'
import assert from 'node:assert/strict'
import sourceManifest from '../../idukki_sources.json' with {type:'json'}
import {declarationCohort, reviewDeclaration} from './declarationCohort.js'

test('reviewed declaration outcomes retain original targets and cross-check source editions', () => {
  assert.deepEqual(declarationCohort.map(row => reviewDeclaration(row)), ['On time', 'Late', 'Late'])
  assert.deepEqual(declarationCohort.map(row => reviewDeclaration(row, true)), ['On time', 'Excluded', 'Excluded'])
  const listings = new Map(sourceManifest.map(source => [source.url, source.date]))
  for (const row of declarationCohort) {
    assert.equal(listings.get(row.noticeUrl), row.noticeListed)
    assert.equal(listings.get(row.declarationUrl), row.declarationListed)
    if (row.extension) {
      assert.equal(row.originalDue, row.extension.expiry)
      assert.equal(listings.get(row.observation.url), row.observation.listedOn)
      assert.ok(row.originalDue < row.published && row.published <= row.revisedDue)
    }
  }
})

test('a passed deadline, no observation, or evidence available too late cannot supply a label', () => {
  const row = declarationCohort[0]
  assert.equal(reviewDeclaration({...row, published: null}), 'Unresolved')
  assert.equal(reviewDeclaration({...row, observation: null}), 'Excluded')
  assert.equal(reviewDeclaration({...row, observation: {...row.observation, availableOn: row.published}}), 'Excluded')
  assert.equal(reviewDeclaration({...row, published: row.originalDue}), 'On time')
})
