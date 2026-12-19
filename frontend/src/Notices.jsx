import {useEffect,useState} from 'react'
import {ExternalLink,RefreshCw} from 'lucide-react'
import AlertSwitch from './AlertSwitch'
import {compare,priority,alertReason} from './monitor'

const dateText=value=>new Date(value).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})
const advice={
  Extension:'Check the revised period and affected parcels against the original order. Update the recovery plan, not the original deadline.',
  'Impact study':'Confirm whether the study is final and whether the expert review is scheduled.',
  'Expert review':'Check the committee recommendation and the decision that follows it.',
  'Preliminary notice':'Verify the notification date, parcel list and objection schedule.',
  Declaration:'Confirm the declared area and whether an award has been issued.',
  Rehabilitation:'Check the approved plan and outstanding household commitments.',
  Award:'Verify disbursement records separately. An award is not proof of payment.'
}

export default function Notices({api,start,data,openTracker}){
  const [feed,setFeed]=useState({sources:[],items:[]})
  const [district,choose]=useState('')
  const [query,search]=useState('')
  const [category,filter]=useState('Latest')
  const [limit,show]=useState(20)
  const [state,setState]=useState('loading')
  const [revision,refresh]=useState(0)
  const [saved,save]=useState(()=>{
    try{
      const values=JSON.parse(localStorage.getItem('bhoom.saved')||'[]')
      return Array.isArray(values)?values:[]
    }catch{return []}
  })
  const [storageError,setStorageError]=useState(false)
  useEffect(()=>{
    const controller=new AbortController()
    fetch(api,{signal:AbortSignal.any([controller.signal,AbortSignal.timeout(25000)]),cache:'no-store'})
      .then(r=>{if(!r.ok)throw Error();return r.json()})
      .then(rows=>{if(!controller.signal.aborted){setFeed(rows);setState('ready')}})
      .catch(()=>{if(!controller.signal.aborted)setState('offline')})
    const timer=setTimeout(()=>refresh(n=>n+1),305000)
    return ()=>{controller.abort();clearTimeout(timer)}
  },[api,revision])
  const {sources,items}=feed
  const byUrl=new Map(items.map(i=>[i.url,i]))
  const projects=data?.projects??[]
  const linked=new Map(projects.filter(x=>x.plan.notice).map(x=>[x.plan.notice,x.id]))
  const alerts=projects.filter(x=>priority(x)<4).sort(compare)
  const signals=[...new Set(items.map(x=>x.signal))].sort()
  const groups={
    Latest:items.filter(i=>i.latest),
    Extensions:items.filter(i=>i.signal==='Extension'),
    Saved:items.filter(i=>saved.includes(i.url)),
    Archive:items
  }
  const filtered=(groups[category]??items.filter(i=>i.signal===category))
    .filter(i=>(!district||i.district===district)&&[i.title,i.district,i.state].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  function toggle(url){
    const next=saved.includes(url)?saved.filter(v=>v!==url):[...saved,url]
    try{localStorage.setItem('bhoom.saved',JSON.stringify(next));save(next);setStorageError(false)}catch{setStorageError(true)}
  }
  return <section className="notices">
    <div className="deskhead">
      <div><small>PROJECT MONITORING</small><h2>{!data?'Connecting to tracker…':!projects.length?'No verified plans yet':alerts.length+' projects need attention'}</h2>
        <p>{projects.length?projects.length+' tracked · '+projects.filter(x=>x.risk!=null).length+' handover forecasts':'Start from a notice below. Add the original handover deadline and a dated progress report to check the schedule.'}</p>
        <button onClick={()=>openTracker(null)}>Open tracker →</button><AlertSwitch projects={projects}/></div>
      <div><small>HANDOVER MODEL</small><h2>{data?.model.status??'Unavailable'}</h2>
        <p>{data?data.model.eligible+' eligible outcomes · 50 required before validation.':'Waiting for records.'} Notice dates alone cannot establish a delay.</p></div>
    </div>
    {alerts.slice(0,5).map(x=><button className="alertrow" key={x.id} onClick={()=>openTracker(x.id)}>{x.plan.name} · {alertReason(x)} →</button>)}
    <div className="heading"><h2>Acquisition evidence · Kerala and Maharashtra</h2>
      <button disabled={state==='loading'} onClick={()=>{setState('loading');refresh(n=>n+1)}}><RefreshCw size={15}/> Refresh listings</button></div>
    <p>{sources.length} district sources · First pages checked every five minutes by the server. Archive coverage varies. Extensions refer to notices, not necessarily late handovers.</p>
    {state==='loading'&&<p role="status">Checking district websites…</p>}
    {state==='offline'&&<div role="alert" className="warning">Service unavailable. Displayed results may be stale.</div>}
    {sources.length>0&&<details><summary>Source health · {sources.filter(s=>!s.stale&&state==='ready').length} of {sources.length} current</summary>
      {sources.map(s=><p key={s.district}><a href={s.source} target="_blank" rel="noreferrer">{s.district}</a> · {s.fetched?(s.stale||state==='offline'?'Cached ':'Fetched ')+dateText(s.fetched)+' IST':'Unavailable'}</p>)}
    </details>}
    <div className="tiles">{Object.entries(groups).map(([name,rows])=><button key={name} aria-pressed={category===name} onClick={()=>{filter(name);show(20);choose('');search('')}}>
      {name==='Archive'?'All documents':name==='Latest'?'Latest listings':name==='Saved'?'Saved on device':'Extension notices'}<strong>{state!=='ready'&&!items.length?'—':rows.length}</strong></button>)}</div>
    <div className="actions"><input aria-label="Search notices" type="search" placeholder="Search within results" value={query} onChange={e=>{search(e.target.value);show(20)}}/>
      <select aria-label="District" value={district} onChange={e=>{choose(e.target.value);show(20)}}><option value="">All districts</option>{sources.map(s=><option key={s.district}>{s.district}</option>)}</select>
      <select aria-label="Document type" value={category} onChange={e=>{filter(e.target.value);show(20)}}>{[...Object.keys(groups),...signals.filter(s=>s!=='Extension')].map(s=><option key={s} value={s}>{s==='Archive'?'All documents':s}</option>)}</select>
      <b>{filtered.length} results</b></div>
    {state==='ready'&&!filtered.length&&<p>No matching documents. Try All documents or clear your search.</p>}
    {storageError&&<p role="alert">Browser storage unavailable. Document not saved.</p>}
    {filtered.slice(0,limit).map(i=><article key={i.url}>
      <div><small><b className={i.signal==='Extension'?'extended':''}>{i.signal}</b> · {i.district}, {i.state} · {i.date}{!i.latest?' · Archive':sources.find(s=>s.district===i.district)?.stale?' · Cached':''}</small>
      <a href={i.url} target="_blank" rel="noreferrer">{i.title} <ExternalLink size={14}/></a>
      <details><summary>Review evidence {i.pdf?'(PDF indexed) ':''}· {i.related.length} possible matches</summary>
        {i.pdf&&<section className="pdf-hints">
          <b>PDF evidence · {i.pdf.pages.length} of {i.pdf.total} pages checked</b>
          <p>Dates and file numbers extracted from text. Verify them in the PDF. None are treated as deadlines.</p>
          {i.pdf.pages.map(p=><a key={p.page} href={i.url+'#page='+p.page} target="_blank" rel="noreferrer">Page {p.page}: {[...p.references,...p.dates].join(' · ')||'No date or file number detected'}{p.unclear?' · Check scan or encoding':''}</a>)}
        </section>}
        <p>{advice[i.signal]??'Verify the order type and affected area in the original document.'}</p>
        <small>Classified from the title. Matches share a district and keywords or file references, not a verified project ID. Check parcel and file numbers before linking records.</small>
        {i.related.map(r=><a key={r.url} href={r.url} target="_blank" rel="noreferrer">{byUrl.get(r.url).date} · {byUrl.get(r.url).title} ({r.terms.join(', ')})</a>)}
        <a href={i.listing} target="_blank" rel="noreferrer">Source listing · retrieved {dateText(i.retrieved)} IST</a>
      </details></div>
      <div className="doc-actions"><button onClick={()=>linked.has(i.url)?openTracker(linked.get(i.url)):start({name:i.title.slice(0,400),district:i.district,state:i.state,notice:i.url})}>{linked.has(i.url)?'View project':'Track project'} →</button>
        <button aria-pressed={saved.includes(i.url)} onClick={()=>toggle(i.url)}>{saved.includes(i.url)?'Saved ✓':'Save for review'}</button></div>
    </article>)}
    {filtered.length>limit&&<button onClick={()=>show(limit+20)}>Show more documents ↓</button>}
  </section>
}

