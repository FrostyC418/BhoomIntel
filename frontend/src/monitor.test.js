import test from 'node:test'
import assert from 'node:assert/strict'
import {summarize,deadlineItems,deadlineState,deadlineAction,mapPoints,reviewKey} from './monitor.js'

test('alert review survives countdown changes but not new reports or a changed stage',()=>{
  const row=project('A','2025-03-01')
  row.days_left=7
  row.milestones=[{name:'Survey',deadline:'2025-03-25',status:'Due today'}]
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

test('one project can have three different deadline states without a forecast',()=>{
  const row=project('A','2025-03-01')
  row.days_left=7
  row.milestones=[
    {name:'Survey',deadline:'2025-02-28',status:'Overdue'},
    {name:'Declaration',deadline:'2025-03-15',status:'Verify completion'},
    {name:'Compensation',deadline:'2025-03-30',status:'Open',days_left:8,prediction:{percent:99}},
  ]
  const items=deadlineItems(row)
  assert.deepEqual(items.map(item=>[item.name,item.state]), [
    ['Full land handover','soon'], ['Survey','overdue'], ['Declaration','unverified'],
  ])
  assert.ok(items.every(item=>item.report.observed==='2025-03-01'))
  assert.match(deadlineAction(items[2]),/dated record confirming Declaration/)
})

test('deadline day is inclusive; completed late is historical, not still overdue',()=>{
  assert.equal(deadlineState({days_left:0,status:'Due today'}),'soon')
  assert.equal(deadlineState({days_left:-1,status:'Verify handover'}),'unverified')
  assert.equal(deadlineState({days_left:-1,status:'Completed late',completed:'2025-04-02'}),null)
})

test('only reported locations appear; missing forecasts never imply low risk',()=>{
  const one=project('A','2025-03-01')
  const two=project('B','2025-03-01')
  one.plan.latitude=12
  one.plan.longitude=77
  one.days_left=7
  assert.deepEqual(mapPoints([one,two]).map(p=>p.risk_level),['DUE_SOON'])
  one.current_status='Overdue'
  assert.equal(mapPoints([one])[0].risk_level,'OVERDUE')
  one.observations[0].completed='2025-03-01'
  assert.equal(mapPoints([one]).length,0)
})
