// Merge overlapping projected markers. Recheck the weighted centre after each merge.
export function clusterPoints(points, distance = 44) {
  const groups = []
  for (const { x, y, project } of points) {
    const next = { x, y, items: [project] }
    let index
    while ((index = groups.findIndex(g => Math.hypot(g.x-next.x, g.y-next.y) < distance)) !== -1) {
      const [other] = groups.splice(index, 1)
      const fraction = other.items.length / (next.items.length + other.items.length)
      next.x += (other.x-next.x)*fraction
      next.y += (other.y-next.y)*fraction
      next.items.push(...other.items)
    }
    groups.push(next)
  }
  return groups
}

export const band = project => project.daysLeft < 0 ? 'OVERDUE' : project.risk_level
export const bands = {HIGH:'High', MODERATE:'Moderate', LOW:'Low', OVERDUE:'Overdue'}
