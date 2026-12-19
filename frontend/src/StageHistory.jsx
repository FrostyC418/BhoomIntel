import {useState} from 'react'
import history from './expandedStages.json'

const rows=history.items
const comparable=rows.filter(r=>!r.qualified)
const within=comparable.filter(r=>r.days<=365).length
const paired=rows.filter(r=>r.original).length

function Source({url,page=1,children}){
  return <a href={url+'#page='+page} target="_blank" rel="noreferrer">{children}</a>
}

export default function StageHistory(){
  const [query,search]=useState('')
  const [filter,choose]=useState('All')
  const [sort,order]=useState('Newest')
  const results=rows.filter(r=>{
    if(![r.title,r.district,r.issue,r.initialIssue].join(' ').toLowerCase().includes(query.toLowerCase().trim()))return false
    switch(filter){
      case 'Within 365 days':return !r.qualified&&r.days<=365
      case 'Over 365 days':return !r.qualified&&r.days>365
      case 'Both PDFs':return !!r.original
      case 'Review':return r.qualified
      default:return true
    }
  }).sort((a,b)=>sort==='Newest'?b.published.localeCompare(a.published):sort==='Longest'?b.days-a.days:a.days-b.days)
  return <section className="checks stage-history">
    <h2>From preliminary notice to declaration</h2>
    <p>Kerala Gazette · Section 11 to Section 19. Each row measures the time between two publications, not possession or final handover.</p>
    <div className="tiles">
      <div>Declaration histories<strong>{rows.length}</strong></div>
      <div>Both PDFs available<strong>{paired}</strong></div>
      <div>Within 365 days<strong>{within}</strong></div>
      <div>Over 365 days<strong>{comparable.length-within}</strong></div>
    </div>
    <p>365 days is a comparison point, not a legal deadline. {rows.length-comparable.length} cases with additional notices or corrections are shown for review and excluded from both counts.</p>
    <div className="duration-bar" aria-hidden="true"><span style={{width:100*within/comparable.length+'%'}}/></div>
    <details><summary>Where the dates come from</summary>
      <p>Screened {history.screened} archived links across Kozhikode and Alappuzha, plus three Idukki histories matched by file reference and Gazette issue. We use publication dates, not website posting dates. A separate initial PDF is linked only when district, issue number and publication date match uniquely.</p>
      <p>These are selected published declarations. Proceedings without a published declaration are missing, so this sample cannot estimate a population delay rate. No deadlines or training labels are inferred.</p>
    </details>
    <div className="actions">
      <input type="search" placeholder="Search by project, district or issue" aria-label="Search histories" value={query} onChange={e=>search(e.target.value)}/>
      <select aria-label="Filter histories" value={filter} onChange={e=>choose(e.target.value)}>{['All','Within 365 days','Over 365 days','Both PDFs','Review'].map(k=><option key={k}>{k}</option>)}</select>
      <select aria-label="Sort histories" value={sort} onChange={e=>order(e.target.value)}>{['Newest','Longest','Shortest'].map(k=><option key={k}>{k}</option>)}</select>
      <b aria-live="polite">{results.length} of {rows.length}</b>
    </div>
    {results.length?<div className="tablebox"><table>
      <thead><tr><th>Declaration</th><th>First notice</th><th>Declared</th><th>Elapsed</th></tr></thead>
      <tbody>{results.map(r=><tr key={r.issue}>
        <td><small>{r.district}</small>{r.title}</td>
        <td>{r.initial}<small>{r.original?<Source url={r.original.url}>Gazette #{r.initialIssue}</Source>:<Source url={r.url} page={r.page}>#{r.initialIssue} cited on p. {r.page}</Source>}</small></td>
        <td>{r.published}<small><Source url={r.url}>Gazette {r.issue}</Source></small></td>
        <td><b>{r.days} days</b>{r.qualified&&<small>Review</small>}</td>
      </tr>)}</tbody>
    </table></div>:<p>No matching declaration. Try another filter or project name.</p>}
  </section>
}
