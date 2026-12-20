import histories from './idukkiHistory.json' with {type:'json'}
import review from './declarationCohort.json' with {type:'json'}
import screening from './declarationScreening.json' with {type:'json'}
import {declarationCoverage} from './declarationCoverage.js'

export const reviewedOn = screening.reviewedOn

const completedHistories = histories.map(history => {
  const evidence = review[history.reference]
  const observation = evidence.observation && {
    ...evidence.observation,
    url: evidence.observation.url ?? history.extension?.url,
  }
  const revision = history.extension && {...(evidence.revision ?? observation), url: history.extension.url}
  return {...history, ...evidence, observation, revision}
})

export const declarationCohort = [...completedHistories, ...screening.items]

export function reviewDeclarationCheckpoint(row) {
  const {observation} = row
  return declarationCoverage({
    originalDue: row.originalDue,
    notice: {gazettedOn: row.initial, listedOn: row.noticeListed},
    observation: observation?.url ? {
      gazettedOn: observation.basis === 'Gazette publication' ? observation.availableOn : undefined,
      listedOn: observation.listedOn,
    } : undefined,
    declaration: {gazettedOn: row.published},
  }, reviewedOn)
}

export function reviewDeclaration(row, districtOnly = false) {
  if (!row.originalDue) return 'Excluded'
  if (!row.published) return 'Unresolved'
  const observed = districtOnly ? row.observation?.listedOn : row.observation?.availableOn
  const notice = districtOnly ? row.noticeListed : row.initial
  if (!notice || !row.observation?.url || !observed ||
      observed <= notice || observed >= row.originalDue || observed >= row.published) {
    return 'Excluded'
  }
  return row.published <= row.originalDue ? 'On time' : 'Late'
}
