import {declarationCohort, reviewDeclaration} from './declarationCohort.js'

function Source({url, page = 1, children}) {
  return <a href={url+'#page='+page} target="_blank" rel="noreferrer">{children}</a>
}

export function DeadlineReview() {
  const statuses = declarationCohort.map(row => reviewDeclaration(row))
  const count = status => statuses.filter(value => value === status).length
  const districtExcluded = declarationCohort.filter(row => reviewDeclaration(row, true) === 'Excluded').length

  return <>
    <h2>Idukki · Declaration deadline pilot</h2>
    <p>{declarationCohort.length} proceedings reviewed against the original Section 19(7) publication deadline:
      {' '}{count('On time')} on time, {count('Late')} late, {count('Excluded')} excluded, {count('Unresolved')} unresolved.
      This comparison is not a finding of noncompliance.</p>
    <p>Using district listing dates alone, {districtExcluded} cases lack a timely observation. The main review uses the Gazette publication date where available; the district may post its copy later.</p>
    <p>No probability is available: this pilot contains only {declarationCohort.length} selected proceedings and has no independent evaluation cohort.</p>
    <div className="tablebox"><table>
      <thead><tr><th>Proceeding</th><th>Original deadline</th><th>Pre-deadline observation</th><th>Revised deadline</th><th>Outcome</th></tr></thead>
      <tbody>{declarationCohort.map((row, index) => <tr key={row.reference}>
        <th>{row.name}<small>{row.reference}</small></th>
        <td>{row.originalDue}<small><Source url={row.noticeUrl}>Notice: {row.initial}</Source> · Listed {row.noticeListed}</small>
          <small>{row.deadlineBasis}</small></td>
        <td>{row.observation?.url ? <>
          <Source url={row.observation.url} page={row.observation.page}>{row.observation.detail}</Source>
          <small>{row.observation.basis}: {row.observation.availableOn} · Listed {row.observation.listedOn}</small>
        </> : 'Not verified'}</td>
        <td>{row.revisedDue ?? 'None verified'}{row.revisedDue && row.published &&
          <small>{row.published <= row.revisedDue ? 'Published within extension' : 'Published after extension'}</small>}</td>
        <td><strong>{statuses[index]}</strong>{row.published &&
          <small><Source url={row.declarationUrl}>Published {row.published}</Source> · Listed {row.declarationListed}</small>}</td>
      </tr>)}</tbody>
    </table></div>
    <p>Full land handover is unresolved in all {declarationCohort.length} proceedings. None has a verified handover deadline and outcome.
      This selected pilot is not a delay-rate estimate and does not feed forecasts.</p>
  </>
}
