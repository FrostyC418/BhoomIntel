import {useEffect,useState,useRef} from 'react'
import {deadlineItems,reviewKey} from './monitor'

export default function AlertSwitch({projects}){
  const [enabled,setEnabled]=useState(false)
  const [message,setMessage]=useState('')
  const seen=useRef(new Set())
  useEffect(()=>{
    const ids=new Set(projects.filter(x=>deadlineItems(x).length).map(reviewKey))
    const count=[...ids].filter(key=>!seen.current.has(key)).length
    seen.current=ids
    if(enabled&&count){
      try{
        new Notification('BhoomIntel · Project alerts',{body:count+' projects with new or changed alerts. Open the tracker to review.',tag:'bhoomintel'})
      }catch{
        queueMicrotask(()=>{setEnabled(false);setMessage('Desktop alerts unavailable in this browser.')})
      }
    }
  },[projects,enabled])
  async function toggle(){
    if(enabled){setEnabled(false);return}
    try{
      if(await Notification.requestPermission()==='granted'){setEnabled(true);setMessage('')}
      else setMessage('Permission not granted. In-app alerts remain available.')
    }catch{setMessage('Desktop alerts unavailable in this browser.')}
  }
  return <div className="notify">
    <button aria-pressed={enabled} onClick={toggle}>{enabled?'Disable desktop alerts':'Enable desktop alerts while overview is open'}</button>
    {message&&<small role="status">{message}</small>}
  </div>
}
