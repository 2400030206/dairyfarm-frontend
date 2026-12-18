import {useEffect,useRef,useState,createContext,useContext} from 'react'
import {createPortal} from 'react-dom'
import {motion} from 'framer-motion'
import {X} from 'lucide-react'

export function Dialog({title,children,close,wide=false}) {
 const ref=useRef(null)
 useEffect(()=>{
  const dialog=ref.current,previous=document.activeElement
  dialog.showModal()
  return ()=>{dialog.close();previous?.focus?.()}
 },[])
 return createPortal(<dialog ref={ref} aria-label={title} onSubmit={e=>e.stopPropagation()} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current)close()}} className={wide?'dialog wide':'dialog'}>
 <motion.div initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} className="dialog-body">
 <div className="split mb-5"><h2>{title}</h2><button type="button" className="icon" aria-label="Close dialog" onClick={close}><X/></button></div>{children}</motion.div></dialog>,document.body)
}
const Confirm=createContext(null)
export const useConfirm=()=>useContext(Confirm)
export default function ConfirmDialog({children}){
 const [item,set]=useState(null)
 function ask(title,description='This action cannot be undone.',action='Confirm'){return new Promise(resolve=>set({title,description,action,resolve}))}
 function reply(value){item.resolve(value);set(null)}
 return <Confirm.Provider value={ask}>{children}{item&&<Dialog title={item.title} close={()=>reply(false)}><p>{item.description}</p><div className="actions mt-6 justify-end"><button className="btn outline" onClick={()=>reply(false)}>Go back</button><button className="btn danger" onClick={()=>reply(true)}>{item.action}</button></div></Dialog>}</Confirm.Provider>
}
