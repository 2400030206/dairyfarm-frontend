import {useCallback,useEffect,useRef,useState} from 'react'
import toast from 'react-hot-toast'

export function useRemote(fetcher,deps=[],enabled=true,poll=0){
 const [state,set]=useState({loading:enabled,data:null,error:null})
 const [revision,bump]=useState(0)
 const refresh=useCallback(()=>bump(n=>n+1),[])
 const fetchRef=useRef(fetcher)
 fetchRef.current=fetcher
 useEffect(()=>{
   if(!enabled){set({loading:false,data:null,error:null});return}
   let alive=true, working=false
   async function load(quiet=false){
    if (working || (quiet && document.hidden)) return
    working=true
    if(!quiet) set(s=>({...s,loading:true,error:null}))
    try {
     const data=await fetchRef.current()
     if(alive) set({loading:false,error:null,data})
    }catch(error){if(alive) set(s=>({loading:false,error:error.message,data:quiet?s.data:null}))}
    finally{working=false}
   }
   load()
   const timer=poll ? setInterval(()=>load(true),poll) : null
   return ()=>{alive=false;clearInterval(timer)}
 },[...deps,enabled,revision,poll])
 return {...state,refresh}
}
export function useAction() {
 const [busy,setBusy]=useState(false)
 const locked=useRef(false)
 async function run(task,message){
  if(locked.current) return
  locked.current=true;setBusy(true)
  try {
   const result=await task()
   if(message) toast.success(message)
   return result
  }catch(error){toast.error(error.message || 'Could not complete this action.')}
  finally{setBusy(false);locked.current=false}
 }
 return {run,busy}
}
export function useDebounce(value,delay=300){
 const [deferred,set]=useState(value)
 useEffect(()=>{const t=setTimeout(()=>set(value),delay);return()=>clearTimeout(t)},[value,delay])
 return deferred
}
