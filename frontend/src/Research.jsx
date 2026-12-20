import {useState} from 'react'
import scans from './scanReview.json'
import cases from './idukkiHistory.json'
import evaluation from './stageEvaluation.json'
import comparison from './modelComparison.json'
import history from './expandedStages.json'
import {DeadlineReview, PublicDeclarationReadiness} from './DeadlineReview.jsx'
import {AlappuzhaDeclarationReview, KozhikodeDeclarationReview} from './NoticeFirstDeclarationReview.jsx'

function Link({href,children,page=1}){
  return <a href={href+'#page='+page} target="_blank" rel="noreferrer">{children}</a>
}

export function Research(){
  const [query,setQuery]=useState('')
  const pages=scans.items.filter(r=>[r.title,r.district,...r.dates,...r.references].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <section className="checks stage-history">
    <PublicDeclarationReadiness/>
    <DeadlineReview/>
    <KozhikodeDeclarationReview/>
    <AlappuzhaDeclarationReview/>
    <h2>Idukki · Reviewed acquisition histories</h2>
    <p>Three cases matched by file reference and Gazette issue. Dates are publication dates. An extension changes the declaration timeline, not the final land handover date.</p>
    <div className="tablebox"><table>
      <thead><tr><th>Project</th><th>Preliminary notice</th><th>Extension order</th><th>Declaration</th><th>Declared area</th></tr></thead>
      <tbody>{cases.map(r=><tr key={r.reference}>
        <th>{r.name}<small>{r.reference}</small></th>
        <td><Link href={r.noticeUrl}>{r.initial}</Link><small>Gazette #{r.initialIssue}</small></td>
        <td>{r.extension?<><Link href={r.extension.url} page={2}>{r.extension.months} months</Link><small>Prior expiry: {r.extension.expiry}</small></>:'No linked order'}</td>
        <td><Link href={r.declarationUrl}>{r.published}</Link><small>#{r.issue} · {r.days} days elapsed</small></td>
        <td><Link href={r.declarationUrl} page={2}>{r.area.toFixed(4)} ha</Link></td>
      </tr>)}</tbody>
    </table></div>
    <p>These histories are included in the <a href="?stages=1">expanded register</a>. No earlier Idukki declaration in this sample was available at those notice dates, so they have no retrospective estimates. Declared area is a later observation, not a predictor.</p>
    <Experiment/>
    <h2>Scanned pages · Needs review</h2>
    <p>Local OCR · {scans.languages.join(' + ')} · {scans.items.length} pages from {new Set(scans.items.map(r=>r.sha256)).size} PDFs. Dates and references below are unverified clues. OCR confidence measures text recognition, not project risk. No OCR clue automatically enters training.</p>
    <div className="actions"><input type="search" aria-label="Search scanned pages" placeholder="Search title, district, date or reference" value={query} onChange={e=>setQuery(e.target.value)}/><b aria-live="polite">{pages.length} pages</b></div>
    {pages.length?<div className="tablebox"><table><thead><tr><th>Original page</th><th>OCR confidence</th><th>Possible dates</th><th>Possible references</th></tr></thead>
      <tbody>{pages.map(r=><tr key={r.sha256+r.page}><td><small>{r.district} · Page {r.page}</small><Link href={r.url} page={r.page}>{r.title}</Link></td>
        <td>{r.confidence}/100</td><td>{r.dates.join(', ')||'None read'}</td><td>{r.references.join(', ')||'None read'}</td></tr>)}</tbody>
    </table></div>:<p>No matching pages.</p>}
  </section>
}

export function Experiment(){
  const e=evaluation
  const {eligible,results,errors}=comparison
  const models={baseline:'Historical median',ridge:'Basic ridge',expanded:'Expanded ridge',forest:'Random forest'}
  const bounded=results.filter(r=>r.bounded.length).length
  const best=Object.keys(models).reduce((a,b)=>errors[a]<=errors[b]?a:b)
  return <>
    <h2>Declaration duration · Research only</h2>
    <p>How many days from preliminary notice to declaration? Across {results.length} historical tests, {models[best].toLowerCase()} had the lowest average absolute error: <b>{errors[best]} days</b>. Lower is better. This is not a probability of late land handover.</p>
    <div className="tiles">{Object.entries(models).map(([key,name])=>
      <div key={key}>{name}<strong>{errors[key]} days</strong></div>)}</div>
    <p><a href="?stages=1">{history.items.length} histories</a> · {history.items.length-eligible} flagged for review · {eligible-results.length} without enough prior evidence · {results.length} tested. Only published pairs are represented. Errors are too large for operational use.</p>
    <details><summary>Compare estimates with actual durations</summary>
      <p>Each model sees the same earlier declarations: at least five published before the notice, including one from that district. Basic ridge uses district and season. Expanded ridge and random forest add notice date, earlier district counts and typical durations, the median of the last five declarations, and initial PDF length. Missing values are filled from training data only.</p>
      <p>Durations below one day are shown and scored as one day (*). This affected {bounded} tests. No later area, extension or handover information is used.</p>
      <div className="tablebox"><table><thead><tr><th>Gazette</th><th>Notice date</th><th>Prior cases</th><th>Actual days</th>{Object.values(models).map(name=><th key={name}>{name}</th>)}</tr></thead>
        <tbody>{results.map(r=><tr key={r.issue}>
          <th><Link href={history.items.find(item=>item.issue===r.issue).url}>{r.issue}</Link><small>{r.district}</small></th>
          <td>{r.asOf}</td><td>{r.train}<small>Latest: {r.latest}</small></td><td><b>{r.actual}</b></td>
          {Object.keys(models).map(key=><td key={key}>{r[key]}{r.bounded.includes(key)?'*':''}</td>)}
        </tr>)}</tbody></table></div>
    </details>
    <details><summary>Original study · {e.results.length} tests on a different sample</summary>
    <p>Could district and month of the first notice predict how long the declaration would take? {e.modelError>=e.medianError?'The model did not beat the historical median.':'The sample is too small for release.'} No predictions from this experiment are shown on projects.</p>
    <div className="tiles">
      <div>Selected histories<strong>{e.eligible}</strong></div><div>Historical tests<strong>{e.results.length}</strong></div>
      <div>Model · mean absolute error<strong>{e.modelError} days</strong></div><div>Median · mean absolute error<strong>{e.medianError} days</strong></div>
    </div>
    <details><summary>Inspect each historical test</summary>
      <p>Ridge regression uses district and seasonal month. Each test uses at least five declarations published before that initial notice, with the district represented. Lower error is better. Only completed publication pairs were available, so this cannot estimate delay probability.</p>
      <div className="tablebox"><table><thead><tr><th>Declaration</th><th>Forecast date</th><th>Prior cases</th><th>Actual days</th><th>Model days</th><th>Median days</th></tr></thead>
        <tbody>{e.results.map(r=><tr key={r.issue}><th>{r.issue}</th><td>{r.asOf}</td><td>{r.train}</td><td>{r.actual}</td><td>{r.estimate}</td><td>{r.baseline}</td></tr>)}</tbody></table></div>
    </details>
    </details>
  </>
}
