import test from 'node:test'
import assert from 'node:assert/strict'
import evidence from './evidence.json' with {type:'json'}
import benchmark from './startBenchmark.json' with {type:'json'}
import report from './nhai.json' with {type:'json'}

test('annexure keeps missing data distinct and flags inconsistent land totals',()=>{
  assert.equal(evidence.kerala.length,26)
  assert.deepEqual(evidence.kerala.filter(p=>p.check).map(p=>p.id),[4,21])
  assert.equal(evidence.kerala.find(p=>p.id===13).required,null)
  assert.equal(evidence.kerala.find(p=>p.id===9).required,0)
  assert.equal(evidence.delhi.length,9)
  for(const p of evidence.delhi) assert.equal(p.days,(Date.parse(p.possession)-Date.parse(p.award))/86400000)
})

test('NHAI benchmark uses only held-out starts and reproduces Brier score',()=>{
  assert.equal(benchmark.source,report.sha256)
  const testSet=report.records.filter(p=>p.award.startsWith('2025') && p.start>=p.award && p.cost!==null)
  assert.equal(testSet.length,benchmark.test)
  assert.equal(Object.keys(benchmark.estimates).length,benchmark.test)
  const errors=testSet.map(p=>{
    const y=Number(Date.parse(p.start)-Date.parse(p.award)>180*86400000)
    return (benchmark.estimates[p.id]/100-y)**2
  })
  assert.ok(Math.abs(errors.reduce((s,x)=>s+x,0)/errors.length-benchmark.brier)<0.0002)
})
