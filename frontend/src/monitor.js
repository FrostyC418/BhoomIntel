export const stages = ['Notification','Survey','Objections','Declaration','Compensation']
export const status = x => x.current_status ?? x.schedule.status
export const high = x => x.risk>=65 || x.milestones?.some(m=>m.prediction?.percent>=65)
export function priority(x) {
  if (x.observations.at(-1).completed) return 5
  if (status(x)==='Overdue') return 0
  if (soon(x)||['Verify handover','Due today'].includes(status(x)) ||
      x.milestones?.some(m=>soon(m)||['Overdue','Due today','Verify completion'].includes(m.status))) return 1
  if (high(x)) return 2
  if (status(x)==='Behind pace') return 3
  return 4
}
export function compare(a,b) {
  return priority(a)-priority(b) || (b.risk??-1)-(a.risk??-1) ||
    a.plan.deadline.localeCompare(b.plan.deadline) || a.plan.reference.localeCompare(b.plan.reference)
}
export function summarize(rows,kind) {
  const groups=new Map()
  for(const x of rows) {
    const last=x.observations.at(-1)
    const key=kind==='Quarter' ? x.plan.deadline.slice(0,4)+' Q'+Math.ceil(Number(x.plan.deadline.slice(5,7))/3) :
      kind==='State'?x.plan.state:x.plan.state+' / '+x.plan.district
    const id=key.toLowerCase()
    const g=groups.get(id)??{key,total:0,open:0,alerts:0,known:0,late:0}
    g.total++
    if(!last.completed)g.open++
    if(priority(x)<4)g.alerts++
    if(last.completed||last.observed>x.plan.deadline){
      g.known++
      if(!last.completed||last.completed>x.plan.deadline)g.late++
    }
    groups.set(id,g)
  }
  return [...groups.values()].sort((a,b)=>kind==='Quarter'?a.key.localeCompare(b.key):b.alerts-a.alerts||a.key.localeCompare(b.key))
}

export const soon = x => x.days_left>0 && x.days_left<=7 && !x.completed
export function mapPoints(rows){
  return rows.filter(x=>!x.observations.at(-1).completed &&
    Number.isFinite(x.plan.latitude) && Number.isFinite(x.plan.longitude)).map(x=>({
    id:x.id,project_id:x.plan.reference,state:x.plan.state,
    latitude:x.plan.latitude,longitude:x.plan.longitude,
    risk_level:status(x)==='Overdue'?'OVERDUE':x.risk==null?'UNSCORED':
      x.risk>=65?'HIGH':x.risk>=35?'MODERATE':'LOW',
    markerLabel:status(x)+(x.risk==null?' · No handover score':' · '+x.risk+'% handover risk')
  }))
}

// A new report or a material change to any alert requires another review.
export function reviewKey(x) {
  const last=x.observations.at(-1)
  return JSON.stringify([x.plan.reference,last.observed,x.observations.length,
    status(x),soon(x),x.risk??null,
    x.milestones?.map(m=>[m.name,m.status,soon(m),m.prediction?.percent??null])??[]])
}

export function alertAction(x) {
  if(status(x)==='Overdue')return 'Confirm outstanding parcels and record a recovery date.'
  const stage=x.milestones?.find(m=>soon(m)||['Overdue','Due today','Verify completion'].includes(m.status))
  if(stage)return 'Check the source for '+stage.name+' and record a dated progress report.'
  if(soon(x)||['Verify handover','Due today'].includes(status(x)))return 'Confirm full possession against the original deadline and record the evidence.'
  if(status(x)==='Behind pace')return 'Check which parcels remain and reconcile the latest possession report with the plan.'
  return 'Review the dated report before deciding whether a follow-up is needed.'
}

export function alertReason(x){
  if(status(x)==='Overdue')return 'Handover overdue'
  const stage=x.milestones?.find(m=>soon(m)||['Overdue','Due today','Verify completion'].includes(m.status))
  if(stage)return stage.name+' · '+(soon(stage)?'Due '+stage.deadline:stage.status)
  if(soon(x))return 'Handover due '+x.plan.deadline
  if(['Verify handover','Due today'].includes(status(x)))return status(x)
  if(x.risk>=65)return x.risk+'% handover risk'
  const flagged=x.milestones?.find(m=>m.prediction?.percent>=65)
  return flagged?flagged.name+' · '+flagged.prediction.percent+'% risk':status(x)
}
