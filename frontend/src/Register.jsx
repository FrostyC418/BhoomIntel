import { useState, useEffect, useMemo, useRef } from 'react'
import { Building2, Download, ExternalLink, Search, ArrowUpRight, ChevronLeft, ChevronRight, Printer, Link2, SlidersHorizontal, CircleHelp } from 'lucide-react'
import Papa from 'papaparse'
import report from './nhai.json'
import { projects, states, modes, size, orders, searchProjects, readView, viewUrl, issues } from './registerLogic'
import './register.css'

const number = value => value == null ? 'Not reported' : value.toLocaleString('en-IN',{maximumFractionDigits:3})
const date = value => new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})
const link = p => report.source+'#page='+p.page
const contractNames = {
  EPC:'Engineering, procurement and construction', HAM:'Hybrid annuity model',
  'BOT Toll':'Build, operate and transfer (toll)', TOT:'Toll, operate and transfer',
  OMT:'Operate, maintain and transfer', PBMC:'Performance-based maintenance contract',
  InvIT:'Infrastructure investment trust', TBD:'To be decided'
}
const contract = mode => contractNames[mode] ? mode+' - '+contractNames[mode] : mode
const lanes = value => value.replace(/(\d+)L/g,'$1 lanes').replace(' PS',' with paved shoulders').replaceAll('/', ' / ').replace('TBD','To be decided')
const highway = p => /^\d+[a-z]*$/i.test(p.highway) ? 'NH-'+p.highway : p.highway
const sortNames = {'Awarded cost':'Highest cost first','Latest start':'Newest start first','Longest interval':'Longest wait to start','Source order':'Record number'}
function download(rows) {
  const csv = Papa.unparse(rows.map(p=>({
    ...report.records[p.id-1], cost_unit:'INR crore', award_to_start_days:p.days<0?null:p.days,
    review:issues(p).join("; "), state_count:p.states.length, snapshot:report.snapshot, source:link(p)
  })), {escapeFormulae:true})
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\uFEFF',csv],{type:'text/csv;charset=utf-8'}))
  a.download = 'NHAI-'+report.snapshot+'.csv'
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href), 1000)
}

export default function Register() {
  useEffect(()=>{document.title='BhoomIntel | Highway project register'},[])
  const [initial] = useState(()=>readView(location.search))
  const [filters,setFilters] = useState(initial.filters)
  const [page,setPage] = useState(initial.page)
  const [choice,select] = useState(initial.choice)
  const selectedRow = useRef(null)
  const [advanced,setAdvanced] = useState(Boolean(initial.filters.mode || initial.filters.flags))
  const [copied,setCopied] = useState('')
  const url = viewUrl(location.pathname,filters,page,choice)
  useEffect(()=>{
    if (!copied) return
    const timer = setTimeout(()=>setCopied(''),2000)
    return ()=>clearTimeout(timer)
  },[copied])
  useEffect(()=>{
    history.replaceState(null,'',url)
  },[url])
  useEffect(()=>{
    const row = selectedRow.current
    if (row) row.parentElement.scrollTop = row.offsetTop
  },[])
  function openProject(project) {
    select(project)
    setCopied('')
    if (innerWidth <= 820) {
      const panel = document.getElementById('facts')
      panel.focus({preventScroll:true})
      panel.scrollIntoView()
    }
  }
  async function copyLink() {
    const href = projectUrl
    try {
      await navigator.clipboard.writeText(href)
      setCopied(href)
    } catch {
      window.prompt('Copy this project link',href)
    }
  }
  function change(update) {
    if (!Object.keys(update).length) setAdvanced(false)
    setFilters(update)
    setPage(0)
    select(null)
    setCopied('')
  }
  const {query='',state='',mode='',order='Awarded cost',flags=false} = filters
  const rows = useMemo(()=>searchProjects(filters),[filters])
  const visible = rows.slice(page*size,(page+1)*size)
  const p = choice || visible[0]
  const projectUrl = p && new URL(viewUrl(location.pathname,filters,page,p),location.origin).href
  const intervals = rows.map(x=>x.days).filter(v=>v>=0).sort((a,b)=>a-b)
  const mid = intervals.length/2
  const median = intervals.length ? (intervals[Math.floor(mid)] + intervals[Math.ceil(mid)-1])/2 : null
  const costs = rows.filter(x=>x.cost!=null)
  const sum = (list,key)=>number(list.reduce((n,x)=>n+x[key],0))
  return <div className="register">
    <nav><b><Building2 size={22}/>BhoomIntel</b><a href="?tracker=1">Project tracker</a><a href="/">District notices</a></nav>
    <div className="shell">
      <div className="heading">
        <div>
          <a href={report.source} target="_blank" rel="noreferrer">NHAI report &middot; {date(report.snapshot)} <ExternalLink size={14}/></a>
          <h1>Explore highway projects</h1>
          <p>Official records only. These projects lack acquisition deadlines and outcomes, so they are not scored.</p>
        </div>
        <button className="primary" disabled={!rows.length} onClick={()=>download(rows)}><Download size={16}/> Download results (CSV)</button>
      </div>
      <div className="finder">
        <div className="tools">
          <label><Search size={18}/><input type="search" aria-label="Search projects" placeholder="Highway, project, company or #ID" value={query} onChange={e=>change({...filters,query:e.target.value})}/></label>
          <select aria-label="State" value={state} onChange={e=>change({...filters,state:e.target.value})}><option value="">All states &amp; UTs</option>{states.map(x=><option key={x}>{x}</option>)}</select>
          <button className="more" aria-expanded={advanced} aria-controls="extras" onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={16}/>More filters{(mode||flags) ? ' ('+(Number(!!mode)+Number(flags))+')':''}</button>
          <button onClick={()=>change({})}>Reset</button>
        </div>
        <div className="extra" id="extras" hidden={!advanced}>
          <label>Contract type<select aria-label="Contract type" value={mode} onChange={e=>change({...filters,mode:e.target.value})}><option value="">All contract types</option>{modes.map(x=><option key={x} value={x}>{contract(x)}</option>)}</select></label>
          <label><input type="checkbox" checked={flags} onChange={e=>change({...filters,flags:e.target.checked})}/> Only records with missing fields, zero values or reversed dates</label>
        </div>
        {!query && !state && !mode && !flags && <div className="examples">Try a search:
          {['NH-44','Punjab','#836'].map(q=><button key={q} onClick={()=>change({...filters,...(q==='Punjab'?{state:q}:{query:q})})}>{q}</button>)}
        </div>}
      </div>
      <div className="metrics">
        <div>Projects found<strong>{number(rows.length)}</strong>out of {number(projects.length)}</div>
        <div>Total contract value<strong>{costs.length ? '₹'+sum(costs,'cost')+' Cr' : '—'}</strong>{rows.length>costs.length ? (rows.length-costs.length)+' without cost excluded':'Awarded, not spent'}</div>
        <div>Combined length<strong>{rows.length ? sum(rows,'km')+' km' : '—'}</strong>Across these projects</div>
        <div>Time from award to start<strong>{median==null?'—':median+' days'}</strong>Median{rows.length>intervals.length ? ' (excludes reversed dates)':''}</div>
      </div>
      <details className="guide"><summary><CircleHelp size={16}/> How to read these numbers</summary>
        <p>The National Highways Authority of India (NHAI) listed these projects as under implementation on {date(report.snapshot)}. This is a dated report, not a live tracker.</p>
        <p><b>Contract value:</b> Cr means crore (10 million rupees). A project in several states counts once in the results, at its full value. Adding separate state totals can count it twice.</p>
        <p><b>Length:</b> Different contracts can cover the same road. The combined length is not the length of unique roads.</p>
        <p><b>Median:</b> The middle value when start intervals are sorted. The report does not give completion deadlines, so this is not a measure of delay.</p>
      </details>
      {!p ? <div className="empty" role="status">No projects match these filters. Try a shorter name or remove a filter. <button onClick={()=>change({})}>Clear filters</button></div> :
      <div className="workspace">
        <div className="listing">
          <div className="pager"><b aria-live="polite">{page*size+1}–{page*size+visible.length} of {number(rows.length)}</b>
            <select aria-label="Sort results" value={order} onChange={e=>change({...filters,order:e.target.value})}>{Object.keys(orders).map(x=><option key={x} value={x}>{sortNames[x]}</option>)}</select>
            <button aria-label="Previous page" disabled={!page} onClick={()=>{setPage(page-1);select(null)}}><ChevronLeft size={16}/></button>
            <button aria-label="Next page" disabled={(page+1)*size>=rows.length} onClick={()=>{setPage(page+1);select(null)}}><ChevronRight size={16}/></button></div>
          <div className="scroll" key={JSON.stringify([page,filters])}>
            {visible.map(x=><button key={x.id} ref={p.id===x.id ? selectedRow : null} aria-pressed={p.id===x.id} onClick={()=>openProject(x)}>
              <span><small>{x.state} &middot; #{x.id}{issues(x).length>0 && <i>Check data</i>}</small><b>{x.name}</b></span>
              <span>{x.cost==null?'Not reported':'₹'+number(x.cost)+' Cr'}<em>{number(x.km)} km</em></span>
            </button>)}
          </div>
        </div>
        <article id="facts" tabIndex={-1}>
          <button className="back-results" onClick={()=>{selectedRow.current.focus();selectedRow.current.scrollIntoView({block:'center'})}}><ChevronLeft size={16}/> Back to results</button>
          <div className="sub"><small>Project #{p.id}</small><button onClick={copyLink}><Link2 size={15}/>{copied===projectUrl?'Copied':'Copy link'}</button><button onClick={()=>window.print()}><Printer size={15}/> Print</button></div>
          <h2 aria-live="polite">{highway(p) && <>{highway(p)} &middot; </>}{p.state}</h2>
          <p className="name">{p.name}</p>
          {issues(p).length>0 && <div className="review-note">Check the source: {issues(p).join(' / ')}</div>}
          <dl>{[['Contract value',p.cost==null?null:'₹'+number(p.cost)+' crore'],['Road length',number(p.km)+' km'],['Lanes',lanes(p.lanes)],['Company',p.company],['Contract type',contract(p.mode)]].map(([key,value])=><div key={key}><dt>{key}</dt><dd>{value??'Not reported'}</dd></div>)}</dl>
          <div className="interval">
            <div className="dates"><div>Contract awarded<b>{date(p.award)}</b></div><ChevronRight size={16}/><div>Listed start date<b>{date(p.start)}</b></div></div>
            <p>{p.days<0 ? 'The dates appear out of order. No interval calculated.' : p.days+' days between award and start. This is not a delay estimate.'}</p>
          </div>
          <a href={link(p)} target="_blank" rel="noreferrer">View original record &middot; NHAI report, page {p.page} <ExternalLink size={14}/></a>
          <a href={"?track="+p.id}>Track acquisition with your own dates <ArrowUpRight size={16}/></a>
          <p>Reported {date(report.snapshot)}. Completion dates and land acquisition progress are not provided.</p>
        </article>
      </div>}
    </div>
  </div>
}

