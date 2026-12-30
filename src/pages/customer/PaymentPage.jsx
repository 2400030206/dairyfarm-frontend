import {useEffect,useRef,useState} from 'react'
import {Link,useParams,useNavigate,useLocation} from 'react-router-dom'
import {Clock3,AlertCircle} from 'lucide-react'
import {onlineEnabled,pay,openPaymentLink} from '../../services/paymentService'
import {getOrder} from '../../services/orderService'
import {useRemote} from '../../hooks/useRemote'
import {Result,Submit} from '../../components/UI'
import {money,dateLabel} from '../../utils/format'
import RazorpayMe from './RazorpayMe'
export default function PaymentPage(){
 const {id}=useParams(),navigate=useNavigate(),location=useLocation()
 const query=useRemote(()=>getOrder(id),[id],true,12000)
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[disabled,setDisabled]=useState(!onlineEnabled)
 const lock=useRef(false),launched=useRef(false)
 const order=query.data
 async function launch(){
  if(lock.current||disabled)return
  lock.current=true;setBusy(true);setError('')
  try{
   const result=await pay(Number(id))
   if(result?.status==='PAID')navigate('/orders/'+id+'/confirmation',{replace:true})
   else {if(result?.status==='FAILED')setError('Your payment failed.');query.refresh()}
  }catch(e){setError(e.message);if(e.status===503)setDisabled(true);query.refresh()}
  finally{lock.current=false;setBusy(false)}
 }
 useEffect(()=>{
  if(!order)return
  if(order.paymentStatus==='PAID'){navigate('/orders/'+id+'/confirmation',{replace:true});return}
  if(order.orderStatus!=='PENDING_PAYMENT'){navigate('/orders/'+id,{replace:true});return}
  if(location.state?.launch&&!launched.current){
   launched.current=true
   navigate(location.pathname,{replace:true,state:null})
   if(order.paymentMethod==='RAZORPAY_LINK'){
    if(order.paymentStatus!=='PENDING'||localStorage.getItem('dairyconnect.opened.'+order.orderNumber))return
    try {openPaymentLink(order)}catch(e){setError(e.message)}
   }else launch()
  }
 },[order])
 if(order?.paymentMethod==='RAZORPAY_LINK')return <Result query={query}>{o=>
  o.orderStatus==='PENDING_PAYMENT'&&<>{error&&<p role="alert">{error}</p>}<RazorpayMe key={o.orderId} order={o} refresh={query.refresh}/></>
 }</Result>
 return <Result query={query}>{o=><div className="panel result-box stack">{error||o.paymentStatus==='FAILED'?<AlertCircle className="danger-text"/>:<Clock3/>}<h1>{error?'Payment interrupted':o.paymentStatus==='FAILED'?'Payment failed':'Payment pending'}</h1><p>{error||'Waiting for verified payment of '+money(o.totalAmount)+'.'}</p>
 {disabled?<p>Online payments are unavailable. You can cancel this order and place a cash order instead.</p>:<><p>Reserved until {dateLabel(o.expiresAt,true)} IST</p><Submit busy={busy} onClick={launch}>Pay {money(o.totalAmount)} with Razorpay</Submit></>}<Link className="text-link" to={'/orders/'+id}>View order status</Link></div>}</Result>
}
