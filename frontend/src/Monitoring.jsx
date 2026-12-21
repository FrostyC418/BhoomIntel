import {lazy,Suspense,useState} from 'react'
import {stages,summarize,mapPoints,deadlineItems,deadlineLabels,deadlineStatus,deadlineAction,compareDeadlines} from './monitor'

export function StageFields({form,today}){
  const [targets,setTargets]=useState(form.targets??{})
  const available=form.update?stages.filter(s=>targets[s]):stages
  if(!available.length)return null
  return <fieldset className="stages">
    <legend>Acquisition milestones</legend>
    <p>{form.update?'Add completion dates for newly finished stages.':'Optional: enter only documented deadlines. Each stage is evaluated separately.'} Leave the actual date empty only if that stage was still open on the report date.</p>
    {available.map(s=><div className="fields" key={s}>
      <label>{s} deadline<input type="date" name={'target'+s} readOnly={form.update} value={targets[s]??''} onChange={e=>setTargets({...targets,[s]:e.target.value})}/></label>
      {targets[s]&&<label>{s} actual<input type="date" max={today} name={'actual'+s} defaultValue={form.actual?.[s]??''} readOnly={!!form.actual?.[s]}/></label>}
    </div>)}
  </fieldset>
}

export function ReportSource({evidence}){
  if(!/^https?:\/\/\S+$/i.test(evidence))return evidence
  return <a href={evidence} target="_blank" rel="noreferrer">{evidence}</a>
}

export function DeadlineList({items,openTracker}){
  return <ul className="deadline-list">
    {items.map(item=><li key={JSON.stringify([item.project.id,item.name])}>
      <div>
        <small className="deadline-state" data-state={item.state}>{deadlineLabels[item.state]}</small>
        <b>{item.name}</b>
        {openTracker&&<small>{item.project.plan.name} · {item.project.plan.reference}</small>}
        <small>Original deadline: <time dateTime={item.deadline}>{item.deadline}</time>{item.state==='soon'&&' · '+deadlineStatus(item)}</small>
      </div>
      <div>
        <b>{item.state==='overdue'?'Still open on ':item.state==='unverified'?'Last open report: ':'Reported open on '}
          <time dateTime={item.report.observed}>{item.report.observed}</time></b>
        <small><ReportSource evidence={item.report.evidence}/></small>
        {item.state==='unverified'&&<small>No completion date or report confirming it was still open after the deadline.</small>}
      </div>
      <div>
        <b>Next action</b>
        <p>{deadlineAction(item)}</p>
        {openTracker&&<button onClick={()=>openTracker(item.project.id)} aria-label={'Review '+item.name+' for '+item.project.plan.name}>Review in tracker →</button>}
      </div>
    </li>)}
  </ul>
}

export function DeadlineQueue({projects,openTracker}){
  const [filter,setFilter]=useState(null)
  const items=projects.flatMap(deadlineItems)
  const visible=(filter ? items.filter(item=>item.state===filter) : items).sort(compareDeadlines)
  return <>
    <h2>Deadline follow-up</h2>
    <p>Counts are deadlines, not projects. Due soon includes today and the next seven days.</p>
    <div className="tiles deadline-filters" role="group" aria-label="Filter deadlines">
      {Object.entries(deadlineLabels).map(([state,label])=><button key={state} aria-pressed={filter===state}
        onClick={()=>setFilter(filter===state?null:state)}>
        {label}<strong>{items.filter(item=>item.state===state).length}</strong>
      </button>)}
    </div>
    {visible.length ? <DeadlineList items={visible} openTracker={openTracker}/> :
      <p role="status">{filter?'No deadlines in this category.':'No active deadline follow-up.'}</p>}
  </>
}

export function TrackerSummary({rows,alerts,setAlerts,reviewedCount}){
  const [group,setGroup]=useState('State')
  if(!rows.length)return null
  const count=rows.filter(x=>deadlineItems(x).length).length
  return <>
    <div className="tiles">
      <div>Needs attention<strong>{count}</strong>{count>0&&<small>{reviewedCount} reviewed in this tracker</small>}<button onClick={()=>setAlerts(!alerts)} aria-pressed={alerts}>{alerts?'Show all projects':'Show alerts only'}</button></div>
    </div>
    <details className="comparison"><summary>Compare states, districts and deadline quarters</summary>
      <div className="actions">{['State','District','Quarter'].map(k=><button key={k} aria-pressed={group===k} onClick={()=>setGroup(k)}>{k}</button>)}</div>
      <div className="tablebox"><table><thead><tr>{[group,'Projects','Open','Alerts','Known / total outcomes','Missed / known deadlines','Miss rate'].map(k=><th key={k}>{k}</th>)}</tr></thead>
      <tbody>{summarize(rows,group).map(g=><tr key={g.key}><th>{g.key}</th><td>{g.total}</td><td>{g.open}</td><td>{g.alerts}</td><td>{g.known} / {g.total}</td><td>{g.late} / {g.known}</td><td>{g.known?Math.round(100*g.late/g.known)+'%':'Unknown'}</td></tr>)}</tbody></table></div>
      <p>Only actual handovers or open reports after the original deadline establish an outcome. Quarters group projects by original handover deadline, not upload date.</p>
    </details>
  </>
}
export function MilestoneStatus({milestones}){
  if(!milestones?.length)return null
  return <>
    <h2>Acquisition milestones</h2>
    <div className="tablebox"><table><thead><tr><th>Milestone</th><th>Original deadline</th><th>Actual / status</th></tr></thead>
      <tbody>{milestones.map(m=><tr key={m.name}><th>{m.name}</th><td>{m.deadline}</td><td>{m.completed} {deadlineStatus(m)}</td></tr>)}</tbody></table></div>
  </>
}

const ProjectMap=lazy(()=>import('./ProjectMap'))
export function LocalMap({rows,selected,onSelect}){
  const [open,setOpen]=useState(false)
  const [focus,setFocus]=useState(null)
  const points=mapPoints(rows)
  if(!rows.length)return null
  const active=points.find(p=>p.id===selected?.id)
  return <section className="local-map">
    <button disabled={!points.length} aria-expanded={open&&!!points.length}
      onClick={()=>{setOpen(!open);setFocus(null)}}>
      {open&&points.length?'Hide map':'Show handover map'} · {points.length} open projects with coordinates
    </button>
    <small>{points.length?'Map tiles load from OpenStreetMap when opened. Only reported locations are shown.':'Enter both latitude and longitude when adding a project to map it.'}</small>
    {open&&points.length>0&&<Suspense fallback="Loading map…">
      <ProjectMap projects={points} selected={active} focus={focus?.id===active?.id?focus:null}
        setFocus={setFocus} onSelect={p=>{setFocus(null);onSelect(p.id)}}
        legend={{DUE_SOON:'Due soon',OVERDUE:'Confirmed overdue',UNVERIFIED:'Needs verification',OPEN:'Open'}}/>
    </Suspense>}
  </section>
}
