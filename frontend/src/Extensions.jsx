import {useState} from 'react'
import scan from './extensions.json'

const groups=new Map()
for(const order of scan.items){
  const key=order.district+' / '+order.reference
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(order)
}

export default function Extensions(){
  const [search,setSearch]=useState('')
  const entries=[...groups].filter(([key,docs])=>
    [key,...docs.map(d=>d.title)].join(' ').toLowerCase().includes(search.trim().toLowerCase()))
  return <section className="checks">
    <h2>Declaration extensions · Kerala</h2>
    <p>These orders extend the time allowed to publish a Section 19(1) declaration. They do not establish when land was handed over or whether the project is still delayed.</p>
    <div className="tiles">
      <div>Archived links screened<strong>{scan.attempted}</strong></div>
      <div>Distinct matching PDFs<strong>{scan.items.length}</strong></div>
      <div>Source references<strong>{groups.size}</strong></div>
      <div>References with multiple files<strong>{[...groups.values()].filter(g=>g.length>1).length}</strong></div>
    </div>
    <details><summary>How these records were identified</summary>
      <p>Archive snapshot, not a live status feed. The scanner checks up to six pages for an explicit expiry, a declaration extension grant and a proceedings or government order reference. It skips unmatched wording and counts identical PDF content once. {scan.failures.length} links failed to process. References are not unique projects. Never add terms together without reviewing the sources.</p>
    </details>
    <div className="actions"><input type="search" aria-label="Search extensions" placeholder="Search road, district or reference" value={search} onChange={e=>setSearch(e.target.value)}/></div>
    {!entries.length&&<p>No matching references.</p>}
    {entries.map(([key,docs])=><section key={key}>
      <h2>{key}</h2>
      <div className="tablebox"><table><thead><tr><th>Reported expiry</th><th>Extension granted</th><th>Listing date</th><th>Source document</th></tr></thead>
        <tbody>{docs.map(d=><tr key={d.sha256}><th>{d.expiry}</th><td>{d.months} months</td><td>{d.date}</td>
          <td><a href={d.url+'#page='+d.page} target="_blank" rel="noreferrer">{d.title} · p. {d.page}</a></td></tr>)}</tbody>
      </table></div>
    </section>)}
  </section>
}
