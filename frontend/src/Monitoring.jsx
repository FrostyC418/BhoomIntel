import {lazy,Suspense,useState} from 'react'
import {priority,stages,summarize,status,high,mapPoints,soon} from './monitor'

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

export function Overview({rows,alerts,setAlerts,reviewedCount}){
  const [group,setGroup]=useState('State')
  if(!rows.length)return null
  const count=rows.filter(x=>priority(x)<4).length
  return <>
    <div className="tiles">
      <div>Needs attention<strong>{count}</strong>{count>0&&<small>{reviewedCount} reviewed in this tracker</small>}<button onClick={()=>setAlerts(!alerts)} aria-pressed={alerts}>{alerts?'Show all projects':'Show alerts only'}</button></div>
      <div>High risk · any milestone<strong>{rows.some(x=>x.risk!=null||x.milestones?.some(m=>m.prediction))?rows.filter(high).length:'Not scored'}</strong></div>
      <div>Confirmed overdue · still open<strong>{rows.filter(x=>status(x)==='Overdue').length}</strong></div>
      <div>Handover needs verification<strong>{rows.filter(x=>status(x)==='Verify handover').length}</strong></div>
    </div>
    <details className="comparison"><summary>Compare states, districts and deadline quarters</summary>
      <div className="actions">{['State','District','Quarter'].map(k=><button key={k} aria-pressed={group===k} onClick={()=>setGroup(k)}>{k}</button>)}</div>
      <div className="tablebox"><table><thead><tr>{[group,'Projects','Open','Alerts','Known / total outcomes','Missed / known deadlines','Miss rate'].map(k=><th key={k}>{k}</th>)}</tr></thead>
      <tbody>{summarize(rows,group).map(g=><tr key={g.key}><th>{g.key}</th><td>{g.total}</td><td>{g.open}</td><td>{g.alerts}</td><td>{g.known} / {g.total}</td><td>{g.late} / {g.known}</td><td>{g.known?Math.round(100*g.late/g.known)+'%':'Unknown'}</td></tr>)}</tbody></table></div>
      <p>Only actual handovers or open reports after the original deadline establish an outcome. Quarters group projects by original handover deadline, not upload date.</p>
    </details>
  </>
}
export function Forecast({entry:x}){
  const last=x.observations.at(-1)
  const state=status(x)
  return <>
    {!last.completed&&soon(x)&&<div className="warning">Handover due in {x.days_left} days. Confirm the remaining parcels and responsible officer.</div>}
    {state==='Verify handover'&&<div className="warning">The deadline has passed since the last report. Confirm actual handover before classifying this project as late.</div>}
    {state==='Overdue'&&<div className="warning">Still open {Math.abs(x.schedule.remaining)} days after the deadline at last report. Confirm outstanding parcels and set a recovery date.</div>}
    {state==='Due today'&&<div className="warning">Handover is due today. Confirm completion with the responsible officer.</div>}
    {x.risk!=null?<div className="notice"><strong>{x.risk}% · {x.risk>=65?'High':x.risk>=35?'Moderate':'Low'} handover delay risk</strong>
      Exploratory estimate using the {last.observed} report.
      {x.drivers.length>0&&<p>Factors increasing model log-odds relative to training averages: {x.drivers.join(', ')}. These are associations, not causes.</p>}</div>:
      !last.completed&&x.days_left>0&&<p>Handover probability unavailable. See Model checks for evidence coverage.</p>}
    {x.milestones?.length>0&&<div className="tablebox"><table><thead><tr><th>Milestone</th><th>Target</th><th>Actual / status</th><th>Delay risk</th></tr></thead>
      <tbody>{x.milestones.map(m=><tr key={m.name}><th>{m.name}</th><td>{m.deadline}</td><td>{m.completed} {soon(m)?'Due in '+m.days_left+' days':m.status}</td><td>{m.prediction?m.prediction.percent+'%':'Not scored'}{m.prediction?.drivers?.length>0&&<small>Risk factors: {m.prediction.drivers.join(', ')}</small>}</td></tr>)}</tbody></table></div>}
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
        legend={{HIGH:'High',MODERATE:'Moderate',LOW:'Low',OVERDUE:'Overdue',UNSCORED:'Not scored'}}/>
    </Suspense>}
  </section>
}
