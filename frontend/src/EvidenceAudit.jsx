import audit from './sourceAudit.json'
import evidence from './evidence.json'

export function Timelines(){
  return <>
    <h2>Delhi · Acquisition timelines</h2>
    <p>Two tables in the 2016 CAG audit describe the same cases. Of {audit.timelines.length} selected cases, {audit.timelines.filter(t=>t.partial).length} still had land outstanding. Possession and transfer to a user department are separate events. No original handover deadlines are recorded here.</p>
    <div className="tablebox"><table>
      <thead><tr>{['Village','Section 4','Section 6','Award','Possession','Award to possession','Land outstanding','Transfer to user department','Sources'].map(h=><th key={h}>{h}</th>)}</tr></thead>
      <tbody>{audit.timelines.map(t=><tr key={t.id}>
        <th>{t.name}</th><td>{t.notification}</td><td>{t.declaration}</td><td>{t.award}</td>
        <td>{t.possession}</td><td>{t.days} days</td><td>{t.partial?'Yes · '+t.outstanding:'Nil reported'}</td>
        <td>{t.transfer??'Not transferred at audit'}</td>
        <td><a href={evidence.delhiUrl+'#page='+t.annexPage} target="_blank" rel="noreferrer">I-A #{t.serial}</a> · <a href={evidence.delhiUrl+'#page='+t.page} target="_blank" rel="noreferrer">I-B #{t.id}</a></td>
      </tr>)}</tbody>
    </table></div>
    <p>Land outstanding uses the audit’s bigha–biswa notation, not decimal hectares. Intervals use the single later possession date in I-B. I-A also lists another date for Tikri Kalan. These selected cases are not a representative sample or late/on-time labels.</p>
  </>
}

export function EvidenceAudit({data}){
  const missing=data?.projects.filter(p=>!p.observations.some(o=>!o.completed&&o.observed<p.plan.deadline))
  const awaiting=data?.projects.filter(p=>p.observations.some(o=>!o.completed&&o.observed<p.plan.deadline)&&
    !p.observations.some(o=>o.completed||o.observed>p.plan.deadline))
  return <>
    <h2>Can we train a handover model?</h2>
    {data&&<div className="tiles">
      <div>Local projects<strong>{data.projects.length}</strong></div>
      <div>No open report before deadline<strong>{missing.length}</strong></div>
      <div>Waiting for outcome<strong>{awaiting.length}</strong></div>
      <div>Eligible for evaluation<strong>{data.model.eligible}</strong></div>
    </div>}
    <p>Each case needs an original land handover deadline, an earlier progress report and evidence of completion or a report confirming it was still open after the deadline. A missing update does not prove delay.</p>
    <h2>Public evidence · archived sources</h2>
    <p>These counts describe the bundled archive, not the live feed. No records from these sources automatically enter training.</p>
    <div className="tablebox"><table><thead><tr><th>Source</th><th>Records</th><th>Why excluded</th></tr></thead>
      <tbody>
        {audit.districts.map(d=><tr key={d.name}><th>{d.name}</th><td>{d.count} notices</td><td>{d.first} to {d.last} · Listing dates do not establish handover.</td></tr>)}
        <tr><th>Kerala highways</th><td>{audit.kerala} records</td><td>Area requirements, no original handover deadline.</td></tr>
        <tr><th>Delhi audit</th><td>{audit.timelines.length} histories</td><td>Possession may be partial. No planned handover date.</td></tr>
        <tr><th>NHAI register</th><td>{audit.highway} contracts</td><td>Contractor start is not land handover.</td></tr>
      </tbody>
    </table></div>
    <details><summary>PDF review · {audit.indexed} of {audit.documents} archived links indexed</summary>
      <p>{audit.uniqueHashes} distinct files by content. {audit.unclear} links had hard-to-read text in the pages sampled. This index sampled up to four pages per file. The Extensions tab uses a separate targeted scan. Shared references are leads for review, not verified project matches.</p>
      {audit.leads.map(l=><div key={l.district+l.reference}><b>{l.district} · {l.reference}</b>
        <ul>{l.documents.map(d=><li key={d.url}><a href={d.url+'#page='+d.page} target="_blank" rel="noreferrer">{d.date} · {d.title} · p. {d.page}</a></li>)}</ul>
      </div>)}
    </details>
  </>
}
