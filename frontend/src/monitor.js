export const stages = ['Notification','Survey','Objections','Declaration','Compensation']
export const status = x => x.current_status ?? x.schedule.status
export const deadlineLabels = {
  soon: 'Due soon',
  overdue: 'Confirmed overdue',
  unverified: 'Needs verification',
}
const deadlineOrder = ['overdue', 'soon', 'unverified']
const byDate = (a,b) => a.deadline.localeCompare(b.deadline)

export function deadlineState(target) {
  if (target.completed) return null
  if (target.status === 'Overdue') return 'overdue'
  if (['Verify handover','Verify completion'].includes(target.status)) return 'unverified'
  if (target.status === 'Due today' || (target.days_left > 0 && target.days_left <= 7)) return 'soon'
  return null
}

export function deadlineStatus(target) {
  const state = deadlineState(target)
  if (state === 'soon') return target.days_left === 0 ? 'Due today' : 'Due in '+target.days_left+' days'
  return state === 'unverified' ? 'Outcome unverified' : deadlineLabels[state] ?? target.status
}

function handover(x) {
  return {name:'Full land handover',deadline:x.plan.deadline,completed:x.observations.at(-1).completed,
    days_left:x.days_left,status:status(x)}
}

export const handoverStatus = x => deadlineStatus(handover(x))

export function deadlineItems(project) {
  const report = project.observations.at(-1)
  return [handover(project), ...(project.milestones ?? [])].flatMap(target => {
    const state = deadlineState(target)
    return state ? [{...target,state,report,project}] : []
  })
}

export const compareDeadlines = (a,b) => deadlineOrder.indexOf(a.state)-deadlineOrder.indexOf(b.state) || byDate(a,b)

export function deadlineAction(item) {
  const handover = item.name === 'Full land handover'
  if (item.state === 'overdue') return handover
    ? 'Confirm a recovery date for the outstanding parcels.'
    : 'Ask the responsible office for a recovery date for '+item.name+'.'
  if (item.state === 'unverified') return handover
    ? 'Obtain a dated record confirming full possession or parcels still outstanding after the deadline.'
    : 'Obtain a dated record confirming '+item.name+' completion or that it remained open after the deadline.'
  return handover
    ? 'Check remaining parcels with the responsible office before the handover deadline.'
    : 'Confirm the scheduled '+item.name+' date with the responsible office.'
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
    if(deadlineItems(x).length)g.alerts++
    if(last.completed||last.observed>x.plan.deadline){
      g.known++
      if(!last.completed||last.completed>x.plan.deadline)g.late++
    }
    groups.set(id,g)
  }
  return [...groups.values()].sort((a,b)=>kind==='Quarter'?a.key.localeCompare(b.key):a.key.localeCompare(b.key))
}

export function mapPoints(rows){
  const bands = {overdue:'OVERDUE',soon:'DUE_SOON',unverified:'UNVERIFIED'}
  return rows.filter(x=>!x.observations.at(-1).completed &&
    Number.isFinite(x.plan.latitude) && Number.isFinite(x.plan.longitude)).map(x=>({
    id:x.id,project_id:x.plan.reference,state:x.plan.state,
    latitude:x.plan.latitude,longitude:x.plan.longitude,
    risk_level:bands[deadlineState(handover(x))] ?? 'OPEN',
    markerLabel:handoverStatus(x)
  }))
}

// Countdown changes within Due soon do not reset review; new reports and status changes do.
export function reviewKey(x) {
  return JSON.stringify([x.plan.reference,x.observations.at(-1).observed,x.observations.length,
    deadlineItems(x).map(m=>[m.name,m.deadline,m.state,m.status])])
}
