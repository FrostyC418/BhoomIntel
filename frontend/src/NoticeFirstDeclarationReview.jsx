import kozhikode from './kozhikodeDeclarationScreening.json'
import alappuzha from './alappuzhaDeclarationScreening.json'
import {declarationCoverage} from './declarationCoverage.js'

function Source({record, children}) {
  return <a href={record.url+'#page='+record.page} target="_blank" rel="noreferrer">{children}</a>
}

function NoticeFirstReview({district, cohort, selection}) {
  const rows = cohort.items.map(row => ({...row, ...declarationCoverage(row, cohort.reviewedOn)}))
  const labeled = rows.filter(row => ['On time', 'Late'].includes(row.outcome))
  const count = key => rows.filter(row => row[key]).length
  return <>
    <h2>{district} · Notice-first declaration screening</h2>
    <p>{selection} Reviewed through {cohort.reviewedOn}.</p>
    <p>{rows.length} proceedings screened: {labeled.length} matched declarations,
      {' '}{rows.filter(row => row.outcome === 'Unresolved').length} unresolved,
      {' '}{rows.filter(row => row.outcome === 'Excluded').length} excluded.</p>
    <p>At 30 days before the original baseline, {count('gazetteInput')} had an eligible Gazette observation and {count('districtInput')} qualified by district listing date.
      {' '}{labeled.filter(row => row.gazetteInput || row.districtInput).length} had both an eligible observation and a matched declaration.</p>
    <div className="tablebox"><table>
      <thead><tr><th>Proceeding</th><th>Original baseline</th><th>Observation at checkpoint</th><th>Declaration outcome</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.reference}>
        <th>{row.name}<small>{row.reference}</small></th>
        <td>{row.originalDue ?? 'Not assigned'}
          <small><Source record={row.notice}>{row.notice.issue ? 'Gazette '+row.notice.issue+' · '+row.notice.gazettedOn : 'Reviewed district PDF'}</Source> · Listed {row.notice.listedOn}</small>
          {row.duplicate && <small><Source record={row.duplicate}>Duplicate listing · {row.duplicate.listedOn}</Source></small>}
        </td>
        <td>{row.checkpoint && <small>Checkpoint {row.checkpoint}</small>}
          {row.observation ? <>
            <Source record={row.observation}>{row.observation.detail}</Source>
            <small>{row.observation.gazettedOn && 'Gazette '+row.observation.gazettedOn+' · '}Listed {row.observation.listedOn}</small>
            <small>Available by checkpoint: Gazette {row.gazetteInput ? 'yes' : 'no'} · District {row.districtInput ? 'yes' : 'no'}</small>
          </> : 'No qualifying observation verified'}
          {row.context && <small><Source record={row.context}>{row.context.detail}</Source> · Listed {row.context.listedOn}</small>}
        </td>
        <td><strong>{row.outcome}</strong>
          {row.declaration && <small><Source record={row.declaration}>{row.declaration.detail} · {row.declaration.gazettedOn}</Source> · Listed {row.declaration.listedOn}</small>}
          {row.note && <small>{row.note}</small>}
        </td>
      </tr>)}</tbody>
    </table></div>
    <p>The original baseline is the day before the notice’s first Gazette anniversary unless an order explicitly records the expiry. Missing declarations are not counted as misses. This retrospective review does not establish noncompliance, full handover outcomes, or probability estimates.</p>
  </>
}

export function KozhikodeDeclarationReview() {
  return <NoticeFirstReview district="Kozhikode" cohort={kozhikode}
    selection="Archived entries titled as Section 11(1) or preliminary notices and listed in 2024–2025 were selected without using declaration outcomes. The identical repost was grouped."/>
}

export function AlappuzhaDeclarationReview() {
  return <NoticeFirstReview district="Alappuzha" cohort={alappuzha}
    selection="Archived 2024–2025 titles appearing to announce Section 11(1) or preliminary notices were screened, excluding titles already identified as extensions or objections. Four PDFs turned out to be extensions, not original notices."/>
}
