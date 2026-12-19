import report from './nhai.json' with {type:'json'}

const projects = report.records.map(p => ({
  ...p,
  search: normalize([p.name,p.state,p.company,p.id,p.highway,p.highway && 'NH-'+p.highway].join(' ')),
  states: p.state.replace('Jammu And Kashmir','Jammu and Kashmir').split(', '),
  days: (Date.parse(p.start)-Date.parse(p.award))/86400000
}))
const states = [...new Set(projects.flatMap(p=>p.states))].sort()
const modes = [...new Set(projects.map(p=>p.mode))].sort()
const size = 25
const orders = {
  'Awarded cost': (a,b)=>(b.cost ?? -1)-(a.cost ?? -1),
  'Latest start': (a,b)=>b.start.localeCompare(a.start),
  'Longest interval': (a,b)=>b.days-a.days,
  'Source order': (a,b)=>a.id-b.id,
}

function normalize(value) {
  return value.toLowerCase().replace(/\bnh[\s.\u2010-\u2014-]*(?=\d)/g,'nh')
}

export function issues(p) {
  const messages = []
  if (p.days < 0) messages.push('Start precedes award')
  if (p.cost == null) messages.push('Missing cost')
  else if (p.cost === 0) messages.push('Zero cost')
  if (!p.km) messages.push('Zero length')
  if (!p.company) messages.push('Missing concessionaire')
  if (!p.highway) messages.push('Missing highway')
  return messages
}

export function searchProjects({query='',state,mode,flags,order='Awarded cost'}) {
  const terms = normalize(query).trim().split(/\s+/).map(term => {
    if (/^#\d+$/.test(term)) return p => p.id === Number(term.slice(1))
    if (/^nh\d+[a-z]*$/.test(term)) {
      const highway = new RegExp('\\b'+term+'\\b')
      return p => highway.test(p.search)
    }
    return p => p.search.includes(term)
  })
  return projects.filter(p => {
    if (state && !p.states.includes(state)) return false
    if (mode && mode !== p.mode) return false
    if (flags && !issues(p).length) return false
    return terms.every(matches => matches(p))
  }).sort(orders[order])
}

export function readView(search) {
  const params = new URLSearchParams(search)
  const filters = {
    query: params.get('q') || '',
    state: states.includes(params.get('state')) ? params.get('state') : '',
    mode: modes.includes(params.get('mode')) ? params.get('mode') : '',
    order: Object.hasOwn(orders,params.get('order')) ? params.get('order') : 'Awarded cost',
    flags: params.get('review') === '1'
  }
  const rows = searchProjects(filters)
  const index = rows.findIndex(p=>p.id===Number(params.get('record')))
  const requested = Number(params.get('page'))
  const page = index>=0 ? Math.floor(index/size) :
    Number.isInteger(requested) && requested>0 && (requested-1)*size<rows.length ? requested-1 : 0
  return {filters,page,choice:rows[index] || null}
}

export function viewUrl(path,filters,page,choice) {
  const params = new URLSearchParams({register:'1'})
  if (filters.query) params.set('q',filters.query)
  if (filters.state) params.set('state',filters.state)
  if (filters.mode) params.set('mode',filters.mode)
  if (filters.order && filters.order!=='Awarded cost') params.set('order',filters.order)
  if (filters.flags) params.set('review','1')
  if (page) params.set('page',page+1)
  if (choice) params.set('record',choice.id)
  return path+(params.size?'?'+params:'')
}

export { projects, states, modes, size, orders }
