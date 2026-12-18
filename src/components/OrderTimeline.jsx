import {motion} from 'framer-motion'
import {Check,Truck,Clock3,X} from 'lucide-react'
import {orderSteps,label,dateLabel} from '../utils/format'
export default function OrderTimeline({order,history}){
 let stages=orderSteps
 if(history.some(h=>h.orderStatus==='PENDING_PAYMENT'))stages=['PENDING_PAYMENT',...stages]
 if(order.orderStatus==='CANCELLED')stages=history.map(h=>h.orderStatus)
 return <ol className="timeline">{stages.map(step=>{
 const event=history.find(h=>h.orderStatus===step)
 const current=order.orderStatus===step
 return <li key={step} aria-current={current?'step':undefined} className={event?'reached':''}><motion.span initial={{scale:.7}} animate={{scale:1}}>{event&&(step==='CANCELLED'?<X/>:current&&step==='PENDING_PAYMENT'?<Clock3/>:<Check/>)}</motion.span>
 <div><h3>{label(step)}{current&&step==='OUT_FOR_DELIVERY'&&<motion.span animate={{x:[0,9,0]}} transition={{duration:3,repeat:Infinity}} className="inline-block ml-2"><Truck size={20}/></motion.span>}</h3>{event&&<small>{dateLabel(event.changedAt,true)} IST</small>}</div></li>
 })}</ol>
}
