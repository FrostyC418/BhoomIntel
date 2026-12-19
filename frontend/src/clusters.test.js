import test from 'node:test'
import assert from 'node:assert/strict'
import {clusterPoints} from './clusters.js'
const projects=Array.from({length:120},(_,i)=>({latitude:i%12,longitude:Math.floor(i/12)}))

test('every map scale preserves all projects without overlapping cluster centres',()=>{
  for(const scale of [5,20,100,1000]){
    const groups=clusterPoints(projects.map(project=>({project,x:project.longitude*scale,y:project.latitude*scale})))
    const members=groups.flatMap(g=>g.items)
    assert.equal(members.length,projects.length)
    assert.equal(new Set(members).size,projects.length)
    for(const [i,g] of groups.entries()){
      assert.ok(groups.slice(i+1).every(h=>Math.hypot(g.x-h.x,g.y-h.y)>=44))
    }
  }
})
