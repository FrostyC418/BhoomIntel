import test from 'node:test'
import assert from 'node:assert/strict'
import {summarize,priority,compare,mapPoints,reviewKey} from './monitor.js'

test('alert review survives countdown changes but not new reports or a changed stage',()=>{
  const row=project('A','2025-03-01')
  row.days_left=7
  row.milestones=[{name:'Survey',status:'Due today'}]
  const key=reviewKey(row)
  row.days_left=6
  assert.equal(reviewKey(row),key)
  row.milestones.push({name:'Declaration',status:'Overdue'})
  assert.notEqual(reviewKey(row),key)
  row.milestones.pop()
  row.observations.push({observed:'2025-03-02'})
  assert.notEqual(reviewKey(row),key)
})

function project(state,observed,completed=null){
  return {plan:{state,district:'Central',deadline:'2025-04-01',reference:state},
    current_status:'On pace', observations:[{observed,completed}], milestones:[]}
}

test('unknown outcomes stay out of miss rates; districts are state-specific',()=>{
  const rows=[project('A','2025-03-01'),project('A','2025-04-02'),
    project('B','2025-04-04','2025-04-01')]
  rows[0].current_status='Verify handover'
  rows[1].current_status='Overdue'
  assert.deepEqual(summarize(rows,'District').map(g=>[g.key,g.known,g.late]),
    [['A / Central',1,1],['B / Central',1,0]])
  assert.equal(summarize(rows,'Quarter')[0].key,'2025 Q2')
  assert.equal(summarize(rows,'State')[0].alerts,2)
})

test('stage alerts count independently of handover forecasts',()=>{
  const row=project('A','2025-03-01')
  row.milestones=[{status:'Open',prediction:{percent:65}}]
  assert.equal(priority(row),2)
  row.milestones=[{status:'Overdue'}]
  assert.equal(priority(row),1)
  const next=project('B','2025-03-01')
  next.plan.deadline='2025-03-11'
  assert.ok(compare(row,next)<0)
  row.milestones=[]
  assert.ok(compare(row,next)>0)
})

test('only reported locations appear; missing forecasts never imply low risk',()=>{
  const one=project('A','2025-03-01')
  const two=project('B','2025-03-01')
  one.plan.latitude=12
  one.plan.longitude=77
  one.days_left=7
  assert.equal(priority(one),1)
  assert.deepEqual(mapPoints([one,two]).map(p=>p.risk_level),['UNSCORED'])
  one.current_status='Overdue'
  assert.equal(mapPoints([one])[0].risk_level,'OVERDUE')
  one.observations[0].completed='2025-03-01'
  assert.equal(mapPoints([one]).length,0)
})
