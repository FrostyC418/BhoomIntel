export function declarationCoverage(row, reviewedOn) {
  if (!row.originalDue) return {outcome: 'Excluded'}
  const date = new Date(row.originalDue)
  date.setUTCDate(date.getUTCDate() - 30)
  const checkpoint = date.toISOString().slice(0, 10)
  const published = row.declaration?.gazettedOn
  const matched = published > row.notice.gazettedOn && published <= reviewedOn
  const outcome = !matched ? 'Unresolved' : published <= row.originalDue ? 'On time' : 'Late'
  const usable = (notice, observed) => Boolean(notice && observed && notice < observed &&
    observed <= checkpoint && checkpoint <= reviewedOn && (!matched || published > checkpoint))
  return {
    outcome,
    checkpoint,
    gazetteInput: usable(row.notice.gazettedOn, row.observation?.gazettedOn),
    districtInput: usable(row.notice.listedOn, row.observation?.listedOn),
  }
}
