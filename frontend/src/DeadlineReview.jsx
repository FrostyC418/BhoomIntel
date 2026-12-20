import {declarationCohort, reviewDeclaration, reviewDeclarationCheckpoint, reviewedOn} from './declarationCohort.js'
import publicCohort from './publicDeclarationCohort.json'
import readiness from './publicDeclarationReadiness.json'

function Source({url, page = 1, children}) {
  return <a href={url+'#page='+page} target="_blank" rel="noreferrer">{children}</a>
}

function PublicSource({record, children}) {
  return <div>
    <Source url={record.url} page={record.page}>{children}</Source>
    {record.gazetted_on && <small>Gazette publication: {record.gazetted_on}</small>}
    {record.listed_on && <small>District listing: {record.listed_on}</small>}
    {record.revised_due && <small>Revised deadline: {record.revised_due}</small>}
  </div>
}

export function PublicDeclarationReadiness() {
  const eventNames = {
    objections: 'Objections decision', rehabilitation: 'Rehabilitation or hearing record',
    extension: 'Extension order', amendment: 'Addendum or correction',
  }
  return <>
    <h2>Phase 7 · Public declaration evidence</h2>
    <p><strong>{readiness.status}.</strong> This reviewed sample checks the evidence required to compare a model and a historical-rate baseline at the {readiness.prediction_days_before_deadline}-day checkpoint. It is not an independent holdout for release.</p>
    <div className="tiles">
      <div>Training groups with inputs and outcomes<strong>{readiness.train_groups} of {readiness.minimum_groups.train} required</strong></div>
      <div>Evaluation groups with inputs and outcomes<strong>{readiness.evaluated_groups} of {readiness.minimum_groups.evaluated} required</strong></div>
    </div>
    <p>From the {readiness.cutoff} cutoff through {readiness.evaluation_close}, {readiness.holdout} proceedings reached the checkpoint. {readiness.holdout_with_inputs} had eligible progress evidence and {readiness.holdout_known_outcomes} had a verified outcome. No probability is published.</p>
    <details>
      <summary>Review {publicCohort.length} proceedings and their sources</summary>
      <div className="tablebox"><table>
        <thead><tr><th>Proceeding</th><th>Preliminary Gazette</th><th>Progress records</th><th>Declaration Gazette</th></tr></thead>
        <tbody>{publicCohort.map(row => <tr key={row.notice.gazetted_on+':'+row.notice.issue}>
          <th>{row.name}<small>{row.reference}</small></th>
          <td><PublicSource record={row.notice}>Gazette {row.notice.issue}</PublicSource></td>
          <td>{row.observations.length ? row.observations.map(event => <PublicSource key={event.url} record={event}>
            {eventNames[event.kind]}
          </PublicSource>) : 'None verified'}</td>
          <td>{row.declaration ? <PublicSource record={row.declaration}>Gazette {row.declaration.issue}</PublicSource> : 'Unresolved'}</td>
        </tr>)}</tbody>
      </table></div>
    </details>
  </>
}

export function DeadlineReview() {
  const statuses = declarationCohort.map(row => reviewDeclaration(row))
  const count = status => statuses.filter(value => value === status).length
  const districtEligible = declarationCohort.filter(row => ['On time', 'Late'].includes(reviewDeclaration(row, true))).length
  const paired = declarationCohort.map(reviewDeclarationCheckpoint)
    .filter(row => ['On time', 'Late'].includes(row.outcome) && (row.gazetteInput || row.districtInput)).length

  return <>
    <h2>Idukki · Declaration deadline evidence</h2>
    <p>{declarationCohort.length} proceedings screened as of {reviewedOn} for comparison with the original Section 19(7) publication deadline:
      {' '}{count('On time')} on time, {count('Late')} late, {count('Excluded')} excluded, {count('Unresolved')} unresolved.
      This comparison is not a finding of noncompliance.</p>
    <p>Using district listing dates for observation availability, {districtEligible} of {count('On time') + count('Late')} labeled cases remain eligible. A Gazette can be published before the district posts its copy.</p>
    <p>At 30 days before the original deadline, {paired} proceedings had both an eligible observation and a later matched declaration. The pilot counts above use any pre-deadline observation, not this fixed checkpoint. No probability is available: there is no independent evaluation cohort.</p>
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
