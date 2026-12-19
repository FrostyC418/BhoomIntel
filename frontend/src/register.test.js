import test from 'node:test'
import assert from 'node:assert/strict'
import report from './nhai.json' with {type:'json'}

test('all NHAI serials and source pages are present',()=>{
  assert.equal(report.records.length,1212)
  assert.equal(new Set(report.records.map(x=>x.page)).size,83)
  report.records.forEach((x,i)=>{
    assert.equal(x.id,i+1)
    assert.ok(x.name && x.state && x.page>=1 && x.page<=83)
    assert.ok(Number.isFinite(Date.parse(x.start)) && Number.isFinite(Date.parse(x.award)))
    assert.ok(x.cost===null || (Number.isFinite(x.cost) && x.cost>=0))
    assert.ok(Number.isFinite(x.km) && x.km>=0)
    assert.ok(!('risk_score' in x))
  })
})
test('source spot check and exceptions survive import',()=>{
  const a=report.records
  assert.deepEqual([a[518].page,a[518].km,a[518].cost,a[518].start],[35,7.817,98.14,'2025-11-15'])
  assert.deepEqual(a.filter(x=>x.start<x.award).map(x=>x.id),[425])
  assert.equal(a.filter(x=>x.cost===null).length,3)
})

import {searchProjects,readView,viewUrl,issues} from './registerLogic.js'
test('exact serial lookup and consistent highway formatting',()=>{
  assert.deepEqual(searchProjects({query:'#425'}).map(p=>p.id),[425])
  const rows = searchProjects({query:'NH44'})
  assert.ok(rows.length)
  for (const query of ['NH 44','NH-44','nh44']) assert.deepEqual(searchProjects({query}),rows)
})
test('deep links restore page, filters and selection; malformed links fall back',()=>{
  const filters={state:'Punjab',order:'Latest start'}
  const rows=searchProjects(filters)
  const view=readView(viewUrl('',filters,2,rows[62]))
  assert.equal(view.choice.id,rows[62].id)
  assert.equal(view.page,2)
  assert.equal(view.filters.state,'Punjab')
  assert.equal(readView('?page=-5&order=constructor&record=99999').page,0)
  assert.ok(rows.some(p=>p.states.length>1))
})
test('review filter includes every exception category',()=>{
  const rows=searchProjects({flags:true})
  assert.ok(rows.every(p=>issues(p).length))
  assert.equal(rows.filter(p=>p.cost==null).length,3)
  assert.ok(rows.some(p=>p.id===425))
})
