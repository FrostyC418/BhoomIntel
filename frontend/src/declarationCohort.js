import histories from './idukkiHistory.json' with {type:'json'}
import review from './declarationCohort.json' with {type:'json'}

export const declarationCohort = histories.map(history => {
  const evidence = review[history.reference]
  const observation = evidence.observation && {
    ...evidence.observation,
    url: evidence.observation.url ?? history.extension?.url,
  }
  return {...history, ...evidence, observation}
})

export function reviewDeclaration(row, districtOnly = false) {
  if (!row.published) return 'Unresolved'
  const observed = districtOnly ? row.observation?.listedOn : row.observation?.availableOn
  const notice = districtOnly ? row.noticeListed : row.initial
  if (!row.originalDue || !row.observation?.url || !observed ||
      observed <= notice || observed >= row.originalDue || observed >= row.published) {
    return 'Excluded'
  }
  return row.published <= row.originalDue ? 'On time' : 'Late'
}
