import {declarationCohort, reviewDeclaration, reviewedOn} from './declarationCohort.js'

function Source({url, page = 1, children}) {
  return <a href={url+'#page='+page} target="_blank" rel="noreferrer">{children}</a>
}

export function DeadlineReview() {
  const statuses = declarationCohort.map(row => reviewDeclaration(row))
  const count = status => statuses.filter(value => value === status).length
  const districtEligible = declarationCohort.filter(row => ['On time', 'Late'].includes(reviewDeclaration(row, true))).length

  return <>
    <h2>Idukki · Declaration deadline evidence</h2>
    <p>{declarationCohort.length} proceedings screened as of {reviewedOn} for comparison with the original Section 19(7) publication deadline:
      {' '}{count('On time')} on time, {count('Late')} late, {count('Excluded')} excluded, {count('Unresolved')} unresolved.
      This comparison is not a finding of noncompliance.</p>
    <p>Using district listing dates for observation availability, {districtEligible} of {count('On time') + count('Late')} labeled cases remain eligible. A Gazette can be published before the district posts its copy.</p>
    <p>No probability is available: this selected sample has no independent evaluation cohort.</p>
    <div className="tablebox"><table>
      <thead><tr><th>Proceeding</th><th>Original deadline</th><th>Pre-deadline observation</th><th>Revised deadline</th><th>Outcome</th></tr></thead>
      <tbody>{declarationCohort.map((row, index) => <tr key={row.reference}>
        <th>{row.name}<small>{row.reference}</small></th>
        <td>{row.originalDue ?? 'Not verified'}<small><Source url={row.noticeUrl}>{row.initial ? 'Gazette '+row.initialIssue+': '+row.initial : 'District notice copy'}</Source> · Listed {row.noticeListed}</small>
          <small>{row.deadlineBasis}</small></td>
        <td>{row.observation?.url ? <>
          <Source url={row.observation.url} page={row.observation.page}>{row.observation.detail}</Source>
          <small>{row.observation.basis}: {row.observation.availableOn} · Listed {row.observation.listedOn}</small>
        </> : 'Not verified'}{row.context && <small>
          <Source url={row.context.url} page={row.context.page}>{row.context.detail}</Source> · Listed {row.context.listedOn}
        </small>}</td>
        <td>{row.revisedDue ?? 'None verified'}{row.revisedDue && row.published &&
          <small>{row.published <= row.revisedDue ? 'Published within extension' : 'Published after extension'}</small>}
          {row.revision && <small><Source url={row.revision.url} page={row.revision.page}>{row.revision.detail}</Source> · Gazette {row.revision.availableOn} · Listed {row.revision.listedOn}</small>}</td>
        <td><strong>{statuses[index]}</strong>{row.published &&
          <small><Source url={row.declarationUrl}>Published {row.published}</Source> · Listed {row.declarationListed}</small>}
          {row.outcomeNote && <small>{row.outcomeNote}</small>}</td>
      </tr>)}</tbody>
    </table></div>
    <p>Full land handover is unresolved in all {declarationCohort.length} proceedings. None has a verified handover deadline and outcome.
      This selected pilot is not a delay-rate estimate and does not feed forecasts.</p>
  </>
}
