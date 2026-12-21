import {useEffect, useState} from 'react'
import 'leaflet/dist/leaflet.css'
import {MapContainer, Marker, TileLayer, Tooltip, useMapEvents} from 'react-leaflet'
import {divIcon} from 'leaflet'
import {Maximize2, Minimize2, Scan, LocateFixed} from 'lucide-react'
import {clusterPoints, band, bands} from './clusters'

const coords = p => [p.latitude,p.longitude]
function Pins({projects,selected,focus,onSelect}) {
  const [zoom,setZoom] = useState(4)
  const map = useMapEvents({zoomend: e=>setZoom(e.target.getZoom())})
  useEffect(()=>{
    function recenter(){
      map.invalidateSize({animate:false})
      map.stop()
      if (focus?.project_id) map.setView(coords(focus),10,{animate:false})
      else if (projects.length) map.fitBounds(projects.map(coords),{
        paddingTopLeft:[40,40],paddingBottomRight:[40,42],maxZoom:10,animate:false
      })
    }
    recenter()
    const observer=new ResizeObserver(recenter)
    observer.observe(map.getContainer())
    return ()=>observer.disconnect()
  },[map,projects,focus])
  const groups = clusterPoints(projects.map(project=>{
    const {x,y}=map.project(coords(project),zoom)
    return {x,y,project}
  }))
  return groups.map(({x,y,items})=>{
    const p=items[0], count=items.length, grouped=count>1
    const active=items.includes(selected)
    const position=map.unproject([x,y],zoom)
    const high=items.filter(i=>band(i)==='HIGH').length
    const label=grouped ? count+' projects'+(p.markerLabel?'':' · '+high+' high risk') :
      p.project_id+' · '+p.state+' · '+(p.markerLabel??(p.daysLeft<0?'Overdue':p.risk_score+'% delay risk'))
    const size=grouped?38:active?24:17
    return <Marker key={zoom+'-'+p.project_id+'-'+count} position={position} title={label}
      zIndexOffset={active?500:0}
      icon={divIcon({className:'pin '+(grouped?'grouped':band(p))+(active?' chosen':''),
        iconSize:[size,size],html:grouped?String(count):''})}
      eventHandlers={{click:()=>{
        if(!grouped) onSelect(p)
        else if(zoom>=18) onSelect(items[(items.indexOf(selected)+1)%count])
        else map.setView(position,Math.min(18,Math.floor(zoom)+2),{animate:false})
      }}}>
      <Tooltip direction="top" offset={[0,-16]}>{label}{grouped && (zoom>=18?' · Cycle projects':' · Zoom in')}</Tooltip>
    </Marker>
  })
}

export default function ProjectMap({projects,selected,focus,setFocus,onSelect,legend=bands}) {
  const [large,expand]=useState(false)
  return <div className={'geo'+(large?' large':'')}>
    <MapContainer center={[22,79]} zoom={4} zoomSnap={0.25} minZoom={3} maxZoom={18} scrollWheelZoom={false}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"/>
      <Pins projects={projects} selected={selected} focus={focus} onSelect={onSelect}/>
    </MapContainer>
    <div className="map-tools">
      <button onClick={()=>setFocus({})}><Scan size={16}/>Fit results</button>
      <button disabled={!selected} title="Locate selected project" aria-label="Locate selected project" onClick={()=>setFocus({...selected})}><LocateFixed size={17}/></button>
      <button aria-label={large?'Shrink map':'Expand map'} onClick={()=>expand(!large)}>{large?<Minimize2 size={16}/>:<Maximize2 size={16}/>}</button>
    </div>
    <div className="map-guide"><b>#</b> Projects in area
      {Object.entries(legend).map(([key,value])=><span key={key} className={key}><i/>{value}</span>)}
    </div>
  </div>
}
