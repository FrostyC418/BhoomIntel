import test from 'node:test'
import assert from 'node:assert/strict'
import sourceManifest from '../../idukki_sources.json' with {type:'json'}
import {declarationCohort, reviewDeclaration} from './declarationCohort.js'

test('reviewed declaration outcomes retain original targets and cross-check source editions', () => {
  assert.deepEqual(declarationCohort.map(row => reviewDeclaration(row)), ['On time', 'Late', 'Late', 'Unresolved', 'Excluded', 'Excluded'])
  assert.deepEqual(declarationCohort.map(row => reviewDeclaration(row, true)), ['On time', 'Late', 'Excluded', 'Unresolved', 'Excluded', 'Excluded'])
  const listings = new Map(sourceManifest.map(source => [source.url, source.date]))
  for (const row of declarationCohort.filter(row => row.published)) {
    assert.equal(listings.get(row.noticeUrl), row.noticeListed)
    assert.equal(listings.get(row.declarationUrl), row.declarationListed)
    if (row.extension) {
      assert.equal(row.originalDue, row.extension.expiry)
      assert.equal(listings.get(row.revision.url), row.revision.listedOn)
      assert.ok(row.originalDue < row.published && row.published <= row.revisedDue)
    }
  }
  const references = declarationCohort.map(row => row.reference)
  assert.equal(new Set(references).size, references.length)
  const mankulam = declarationCohort.find(row => row.reference === 'DCIDK/880/2021-C7')
  assert.ok(mankulam.context.listedOn < mankulam.initial)
  assert.equal(mankulam.observation, undefined)
})

test('a passed deadline, no observation, or evidence available too late cannot supply a label', () => {
  const row = declarationCohort[0]
  assert.equal(reviewDeclaration({...row, published: null}), 'Unresolved')
  assert.equal(reviewDeclaration({...row, observation: null}), 'Excluded')
  assert.equal(reviewDeclaration({...row, observation: {...row.observation, availableOn: row.published}}), 'Excluded')
  assert.equal(reviewDeclaration({...row, published: row.originalDue}), 'On time')
})
