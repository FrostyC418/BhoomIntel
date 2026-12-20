import {Timelines,EvidenceAudit} from './EvidenceAudit'
import Extensions from './Extensions'
import {Research,Experiment} from './Research'
import StageHistory from './StageHistory'
import Notices from './Notices'
import {Forecast,Overview,StageFields,LocalMap} from './Monitoring'
import {priority,compare,stages,status,alertReason,alertAction,reviewKey} from './monitor'
import {useEffect,useState} from 'react'
import {Route,Plus,Database,ChevronRight,Download} from 'lucide-react'
import evidence from './evidence.json'
import benchmark from './startBenchmark.json'
import nhai from './nhai.json'
import './ledger.css'

const api=import.meta.env.VITE_LEDGER_URL || (location.port==='5173'||location.port==='4173'?'http://'+location.hostname+':8000':'')+'/api/acquisitions'
const params=new URLSearchParams(location.search)
const seed=nhai.records.find(p=>p.id===Number(params.get('track')))
const fmt=v=>v==null?'Not reported':v.toLocaleString('en-IN',{maximumFractionDigits:4})
const currentDay=()=>new Date(Date.now()+330*60000).toISOString().slice(0,10)
const labels=['Project tracker','Kerala acquisitions','Delhi outcomes','Model checks','Overview','Extensions','Stage history','Evidence lab']
const planFields=[
  ['reference','Unique project reference'],['name','Project name'],['state','State or UT'],['district','District'],
  ['start','Acquisition start','date'],['deadline','Original handover deadline','date'],['area','Total to acquire (ha)','number'],
  ['families','Affected families · optional','number'],['source','Source for the plan and deadline'],
  ['latitude','Latitude (optional)','number'],['longitude','Longitude (optional)','number']
]
const progressFields=[
  ['observed','Report date','date'],['possessed','Land in possession (ha)','number'],['cases','Active legal cases','number'],
  ['paid','Compensation paid (%)','number'],['docs','Documents complete (%)','number'],['rehab','Rehabilitation (%) · optional','number'],
  ['approvals','Pending approvals · optional','number'],['completed','Actual handover · if complete','date'],['evidence','Source for this update']
]
function Fields({fields,defaults={}}){
  return <div className="fields">{fields.map(([key,label,type='text'])=>
    <label key={key}>{label}<input type={type} name={key} defaultValue={defaults[key]??''}
      required={!['rehab','completed','approvals','families','latitude','longitude'].includes(key)} maxLength={400}
      min={type==='number'?({latitude:-85,longitude:-180}[key]??0):undefined} step={['approvals','families','cases'].includes(key)?1:'any'}
      max={['paid','docs','rehab'].includes(key)?100:type==='date'&&key!=='deadline'?currentDay():undefined}/></label>)}</div>
}

async function request(path='',body){
  const response=await fetch(api+path,{signal:AbortSignal.timeout(15000),...(body?{
    method:'POST',headers:{'Content-Type':'application/json','X-BhoomIntel':'local'},body:JSON.stringify(body)
  }:{})})
  const data=await response.json()
  if(!response.ok)throw Error(Array.isArray(data.detail)?data.detail.map(x=>x.loc.slice(1).join(' ')+': '+x.msg).join('; '):data.detail||'Request failed')
  return data
}
function exportData(rows){
  const url=URL.createObjectURL(new Blob([JSON.stringify(rows.map(({plan,observations})=>({plan,observations})),null,2)],{type:'application/json'}))
  const a=document.createElement('a')
  a.href=url
  a.download='acquisition-history.json'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(url),2000)
}

function ReportSource({evidence}){
  if(!/^https?:\/\/\S+$/i.test(evidence))return evidence
  return <a href={evidence} target="_blank" rel="noreferrer">{evidence}</a>
}

function PublicData({tab,start}){
  if(tab===2)return <Timelines/>
  return <>
    <h2>Kerala · {evidence.kerala.length} highway records</h2>
    <p><a href={evidence.keralaUrl+'#page=13'} target="_blank" rel="noreferrer">Lok Sabha question 279 · Annexure III · 18 Dec 2025</a>. A dated report, not a live feed. The four stage columns describe additional requirements, not possession. No handover deadline was reported.</p>
    <p>Land figures are in hectares. The report skips serial numbers 5 and 6. “Check totals” flags a difference above 0.02 ha between total land and the sum of available land and land to acquire. Source values are preserved.</p>
    <details><summary>What do the columns mean?</summary><p>3A, 3D, 3G and 3H are the acquisition stage codes used in the annexure. Values are shown as published. NA and Nil are not replaced with zero. Deposit is the amount deposited with the land acquisition authority in crore rupees, not a payment confirmation for families.</p></details>
    <div className="tablebox"><table><thead><tr>{['Highway project','Total','Available','To acquire','3A','3D','3G','3H','Deposit (Cr)','Source'].map(x=><th key={x}>{x}</th>)}</tr></thead>
      <tbody>{evidence.kerala.map(p=><tr key={p.id}><th>{p.name}<small>{p.nh==='-'?'':('NH '+p.nh+' · ')}{p.status}</small>{p.check&&<em>Check totals</em>}<button onClick={()=>start({name:p.name,state:'Kerala',reference:'KL-279-'+p.id,area:!p.check&&p.required>0?p.required:''})}>Track</button></th>
        <td>{fmt(p.total)}</td><td>{fmt(p.available)}</td><td>{fmt(p.required)}</td>{p.stages.map((x,i)=><td key={i}>{x}</td>)}
        <td>{fmt(p.deposit)}</td><td><a href={evidence.keralaUrl+'#page='+p.page} target="_blank" rel="noreferrer">#{p.id}</a></td>
        </tr>)}</tbody></table></div>
  </>
}
function Progress({entry}){
  const {plan,schedule,observations}=entry
  const last=observations.at(-1)
  const next=[]
  if(!last.completed){
    if(last.approvals)next.push('Assign an owner and follow-up date for each of the '+last.approvals+' pending approvals.')
    if(last.cases)next.push('Review the '+last.cases+' open legal cases and confirm whether any block possession.')
    if(last.docs<100)next.push('Verify outstanding land records with the district office.')
    if(last.paid<100)next.push('Reconcile unpaid compensation claims with the payment register.')
    if(last.rehab!=null&&last.rehab<100)next.push('Check outstanding rehabilitation commitments with affected households.')
    if(!next.length)next.push('Confirm the remaining parcels and next handover date.')
  }
  return <>
    <h2>Possession against plan</h2>
    <div className="progressline"><span>Reported</span><progress value={schedule.progress} max="100"/><b>{schedule.progress}%</b></div>
    <div className="progressline"><span>Linear plan</span><progress value={schedule.expected} max="100"/><b>{schedule.expected}%</b></div>
    {!last.completed&&<><p>{fmt(plan.area-last.possessed)} ha remain as of {last.observed}. These checks are based on reported fields, not a model prediction.</p>
    <ul>{next.map(text=><li key={text}>{text}</li>)}</ul></>}
  </>
}

function Checks({data}){
  const model=data?.model
  return <div className="checks">
    <EvidenceAudit data={data}/><Experiment/>
    <h2>Land handover · local projects</h2>
    <p>{model ? model.status+' · '+model.eligible+' documented outcomes with earlier reports.' : 'Connect to the local database to see evidence coverage.'}</p>
    {Object.entries(model?.stages??{}).map(([name,info])=><p key={name}><b>{name}:</b> {info.eligible} documented outcomes with earlier reports</p>)}
    <p>Ledger counts are not a validation cohort. Forecasts are unavailable until a reviewed cohort with source availability dates and related projects grouped is evaluated independently.</p>
    <hr/><h2>Separate benchmark · contractor start</h2>
    <p>Did the contractor start more than 180 days after award? This is a research threshold, not a contractual deadline or a measure of land acquisition delay.</p>
    <div className="tiles">{[['Training records',benchmark.train],['2025 holdout',benchmark.test],['Over 180 days',benchmark.positive],['Brier score',benchmark.brier]].map(([k,v])=><div key={k}>{k}<strong>{v}</strong></div>)}</div>
    <p>Logistic regression using contract type, road length and awarded cost. Brier score measures squared probability error (lower is better); the constant training-rate baseline scored {benchmark.baseline}. ROC AUC: {benchmark.auc}.</p>
    <p><a href={nhai.source} target="_blank" rel="noreferrer">NHAI · 1 Dec 2026</a> lists projects still under implementation. It omits finished projects and is subject to selection bias. Training used awards before July 2024 with starts before 2025. Testing used 2025 awards. Missing costs and reversed dates were excluded.</p>
    <details><summary>Inspect all held-out estimates and actual starts</summary>
      <div className="tablebox"><table><thead><tr><th>Source</th><th>Project</th><th>Estimated chance of over 180 days</th><th>Actual interval</th></tr></thead>
      <tbody>{nhai.records.filter(p=>benchmark.estimates[p.id]!=null).map(p=><tr key={p.id}><td><a href={nhai.source+'#page='+p.page} target="_blank" rel="noreferrer">#{p.id}</a></td><td>{p.name}</td><td>{benchmark.estimates[p.id]}%</td><td>{(Date.parse(p.start)-Date.parse(p.award))/86400000} days</td></tr>)}</tbody></table></div>
    </details>
  </div>
}

export default function Ledger(){
  const today=currentDay()
  const [data,setData]=useState(null)
  const [offline,setOffline]=useState(false)
  const [preference,setTab]=useState((seed||params.has('tracker'))?0:params.has('audit')?3:params.has('delhi')?2:params.has('extensions')?5:params.has('stages')?6:params.has('research')?7:null)
  const tab=preference??4
  const [current,setCurrent]=useState(null)
  const [form,setForm]=useState(seed?{name:seed.name,state:seed.state,reference:'NHAI-20261201-'+seed.id}:null)
  const [message,setMessage]=useState('')
  const [busy,setBusy]=useState(false)
  const [alerts,setAlerts]=useState(false)
  const [reviewed,setReviewed]=useState(new Set())
  const [query,setQuery]=useState('')
  const [reload,refresh]=useState(0)
  useEffect(()=>{
    document.title='BhoomIntel | Land acquisition tracker'
    let active=true
    request().then(result=>{if(active){setData(result);setOffline(false)}}).catch(()=>{if(active)setOffline(true)})
    const onFocus=()=>{if(active)refresh(n=>n+1)}
    window.addEventListener('focus',onFocus)
    const tick=setTimeout(onFocus,60000)
    return ()=>{active=false;window.removeEventListener('focus',onFocus);clearTimeout(tick)}
  },[reload])
  const matching=(data?.projects??[]).filter(x=>[x.plan.reference,x.plan.name,x.plan.district,x.plan.state].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort(compare)
  const rows=alerts?matching.filter(x=>priority(x)<4):matching
  const selected=rows.find(x=>x.id===current)||rows[0]
  const selectedAlert=selected && priority(selected)<4
  const selectedKey=selectedAlert ? reviewKey(selected) : null
  const reviewedCount=matching.filter(x=>priority(x)<4 && reviewed.has(reviewKey(x))).length

  function toggleReview(){
    setReviewed(previous=>{
      const next=new Set(previous)
      if(next.has(selectedKey))next.delete(selectedKey)
      else next.add(selectedKey)
      return next
    })
  }
  function openTab(i){
    history.replaceState(null,'',i===0?'?tracker=1':i===3?'?audit=1':i===2?'?delhi=1':i===5?'?extensions=1':i===6?'?stages=1':i===7?'?research=1':location.pathname)
    setTab(i);setForm(null);setMessage('');document.querySelector('.ledger').scrollTop=0
  }
  function start(values){
    openTab(0);setForm(values)
  }
  async function save(path,body){
    if(busy)return
    setBusy(true);setMessage('')
    try{
      const result=await request(path,body)
      setCurrent(Array.isArray(result)?result[0]:result)
      setTab(0);history.replaceState(null,'','?tracker=1')
      setForm(null);setAlerts(false);setQuery('');setMessage('Saved to the local database.');refresh(n=>n+1)
    }catch(e){setMessage(e.message)}
    finally{setBusy(false)}
  }
  function submit(e){
    e.preventDefault()
    const raw=new FormData(e.currentTarget)
    const collect=fields=>Object.fromEntries(fields.map(([key,,type])=>{
      const v=raw.get(key)
      return [key,v===''?null:type==='number'?Number(v):v]
    }))
    const obs=collect(progressFields)
    const targets=Object.fromEntries(stages.filter(s=>raw.get('target'+s)).map(s=>[s,raw.get('target'+s)]))
    obs.milestones=Object.fromEntries(Object.keys(targets).map(s=>[s,raw.get('actual'+s)||null]))
    if(form.update)save('/'+form.id+'/updates?version='+form.version,obs)
    else save('',[{plan:{...collect(planFields),targets,notice:form.notice},observations:[obs]}])
  }
  return <div className="ledger">
    <nav><b><Route/>BhoomIntel</b><a href="?register=1">NHAI register</a></nav>
    <main>
      <div className="heading"><div><h1>Land acquisition monitor</h1><p>District notices, official reports and documented handovers</p></div>
        <button className="primary" disabled={busy} onClick={()=>start({})}><Plus size={17}/>Add project</button></div>
      <div className="switches">{[4,0,6,5,7,1,2,3].map(i=><button key={i} disabled={busy} aria-pressed={tab===i} onClick={()=>openTab(i)}>{labels[i]}{i===0&&data?' ('+data.projects.length+')':''}</button>)}</div>
      {offline&&<div className="warning" role="alert">Local API unavailable. Any displayed local records may be stale. Public reports remain available. <button onClick={()=>refresh(n=>n+1)}>Reconnect</button></div>}
      {message&&<div className="notice" role="status">{message}</div>}
      {tab===7?<Research/>:tab===6?<StageHistory/>:tab===5?<Extensions/>:tab===4?<Notices api={api.replace(/acquisitions$/, 'desk')} data={data} start={start} openTracker={id=>{setCurrent(id);setQuery('');setAlerts(false);openTab(0)}}/>:tab===3?<Checks data={data}/>:tab!==0?<PublicData tab={tab} start={start}/>:form?
        <form key={form.update?'edit-'+form.id:'new-'+(form.reference||'')} onSubmit={submit}>
          <h2>{form.update?'Update '+form.name:'Record an acquisition plan'}</h2>
          <p>Use aggregate project data only. Use an authorized workspace. Do not enter personal or confidential information.</p>
          {form.notice&&<p><a href={form.notice} target="_blank" rel="noreferrer">Original district notice</a> - verify the plan and cite the separate deadline source below.</p>}
          {!form.update&&<><p>Check any prefilled fields against your source. Original dates are fixed after saving. Use the acquisition deadline, not the road opening date.</p><Fields fields={planFields} defaults={form}/></>}
          <h2>Dated progress report</h2>
          <p>Record the actual values as of the report date. Leave handover blank until full possession. Each update is kept in history.</p>
          <Fields fields={progressFields}/>
          <StageFields form={form} today={today}/>
          <div className="actions"><button className="primary" disabled={busy||offline||!data}>Save {form.update?'update':'project'}</button><button type="button" disabled={busy} onClick={()=>openTab(0)}>Cancel</button></div>
        </form>:
        <>
          <div className="actions"><label className="searchbox"><Database size={17}/><input type="search" placeholder="Find a project or district" aria-label="Find a project" value={query} onChange={e=>setQuery(e.target.value)}/></label>
            <button disabled={!rows.length||offline} onClick={()=>exportData(rows)}><Download size={16}/>Export history</button>
            <label>Import JSON<input disabled={busy||offline||!data} type="file" accept=".json" onChange={async e=>{
              const file=e.target.files[0];e.target.value=''
              if(file)try{await save('',JSON.parse(await file.text()))}catch{setMessage('Invalid JSON. Use an exported history file.')}
            }}/></label></div>
          <Overview rows={matching} alerts={alerts} setAlerts={setAlerts} reviewedCount={reviewedCount}/>
          <p>Alerts flag confirmed misses, deadlines due within 7 days, missing confirmation, and below-plan possession. Pace is measured at the report date, not a probability.</p>
          <LocalMap rows={rows} selected={selected} onSelect={setCurrent}/>
          {!selected?<div className="empty">{!data?(offline?'No tracker data could be loaded. Reconnect to the local API to view projects.':'Loading local projects…'):alerts&&matching.length?'No active alerts.':query?'No matching project.':'No local records yet. Add a project or choose Track in Kerala acquisitions.'}</div>:
          <div className="split">
            <div className="list">{rows.map(x=><button key={x.id} aria-pressed={x.id===selected.id} onClick={()=>{setCurrent(x.id);if(innerWidth<760)document.querySelector('.record').scrollIntoView()}}>
              <span>{x.plan.name}<small>{x.plan.district} · {status(x)}{priority(x)<4 && reviewed.has(reviewKey(x)) && ' · Reviewed'}{x.risk!=null && " · "+x.risk+"%"}</small></span><ChevronRight size={16}/></button>)}</div>
            <article className="record"><h2>{selected.plan.name}</h2>
              <p>{selected.plan.reference} · {selected.plan.district}, {selected.plan.state}</p>
              <div className="tiles"><div>Status · {data.as_of}<strong>{status(selected)}</strong></div><div>Possession · {selected.observations.at(-1).observed}<strong>{selected.schedule.progress}%</strong></div></div>
              <p>Plan: {selected.plan.start} to {selected.plan.deadline} · {selected.plan.area} ha · {selected.plan.source}</p>
              {selected.plan.notice&&<a href={selected.plan.notice} target="_blank" rel="noreferrer">Original district notice</a>}
              {selectedAlert&&<section className="notice" aria-label="Alert review">
                <strong>{alertReason(selected)}</strong>
                <p>{alertAction(selected)}</p>
                <p>Latest report ({selected.observations.at(-1).observed}): <ReportSource evidence={selected.observations.at(-1).evidence}/></p>
                <button disabled={offline} aria-pressed={reviewed.has(selectedKey)} onClick={toggleReview}>
                  {reviewed.has(selectedKey)?'Mark as unreviewed':'Mark alert reviewed'}
                </button>
                <small>Review is for this open tracker only. It does not resolve the alert or change the record.</small>
              </section>}
              <Forecast entry={selected}/>
              {selected.schedule.variance!=null?<p>Handover: {selected.observations.at(-1).completed} · {Math.abs(selected.schedule.variance)} days {selected.schedule.variance>0?'late':selected.schedule.variance<0?'early':'from target'}</p>:
              <>{selected.days_left>0&&selected.schedule.needed!=null&&<p>Plan at last report: {selected.schedule.expected}%. Required from that report: {selected.schedule.needed} ha/day.</p>}
              <button disabled={offline} className="primary" onClick={()=>start({update:true,id:selected.id,version:selected.observations.length,name:selected.plan.name,targets:selected.plan.targets,actual:selected.observations.at(-1).milestones})}>Add progress or handover</button></>}
              <Progress entry={selected}/>
              <h2>Report history</h2>{selected.observations.map((o,i)=><div className="history" key={o.observed}><b>{o.observed} · {o.possessed} ha in possession</b>
                <p>{o.cases} cases · {o.approvals??"Unknown"} pending approvals · {o.paid}% paid · {o.docs}% documented · Rehabilitation: {o.rehab==null?'not supplied':o.rehab+'%'}</p>
                <small><ReportSource evidence={o.evidence}/> · Logged {selected.recorded[i]} by {selected.actors?.[i]??'unknown'}</small></div>)}
            </article>
          </div>}
        </>}
    </main>
  </div>
}


