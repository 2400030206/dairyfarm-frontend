import {useRef,useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {Sunrise,Sunset,Check,Smartphone,CreditCard,Landmark,Banknote,ExternalLink} from 'lucide-react'
import {AddressPicker} from './Addresses'
import {CartGuard,Summary,useCoupon} from './CartPage'
import {useCart} from '../../context/CartContext'
import {place} from '../../services/orderService'
import {onlineEnabled} from '../../services/paymentService'
import {label,today,slotLabel,dateLabel,addressText} from '../../utils/format'
import {PageTitle,Field,ErrorText,Submit} from '../../components/UI'
export function Slots({value,onChange}){
 return <div className="two-grid slots">{['MORNING','EVENING'].map((slot,i)=><label key={slot} className={'choice '+(value===slot?'chosen':'')}><input type="radio" name="slot" checked={value===slot} onChange={()=>onChange(slot)}/>{i?<Sunset/>:<Sunrise/>}{slotLabel(slot)}</label>)}</div>
}
export const methods=[['CASH_ON_DELIVERY',Banknote],['RAZORPAY_ME',ExternalLink],['UPI',Smartphone],['CREDIT_CARD',CreditCard],['DEBIT_CARD',CreditCard],['NET_BANKING',Landmark]]
export function Steps({current}){
 return <ol className="steps">{['Address','Delivery','Payment','Review','Confirmation'].map((step,i)=><li key={step} className={i<=current?'current':''} aria-current={current===i?'step':undefined}><span>{i<current?<Check/>:i+1}</span>{step}</li>)}</ol>
}
export default function CheckoutPage(){
 const [step,setStep]=useState(0),[address,setAddress]=useState(null),[date,setDate]=useState(today),[slot,setSlot]=useState('MORNING'),[method,setMethod]=useState('CASH_ON_DELIVERY')
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[uncertain,setUncertain]=useState(false)
 const [coupon,change]=useCoupon(),{cart,reset,reload}=useCart(),navigate=useNavigate(),lock=useRef(false)
 function next(n){setStep(n);setError('');window.scrollTo(0,0)}
 async function confirm(){
  if(lock.current)return
  lock.current=true;setBusy(true);setError('')
  try{
   const order=await place({addressId:address.addressId,expectedDeliveryDate:date,deliverySlot:slot,paymentMethod:method,couponCode:coupon.trim()||null})
   navigate(order.orderStatus==='PENDING_PAYMENT'?'/payment/'+order.orderId:'/orders/'+order.orderId+'/confirmation',{replace:true,state:{launch:method!=='RAZORPAY_ME'}})
   reset()
  }catch(e){
   setError(e.message)
   if(!e.status||e.status>=500&&e.status!==503)setUncertain(true)
   else {lock.current=false;reload()}
   setBusy(false)
  }
 }
 return <><PageTitle title="Checkout"/><CartGuard><Steps current={step}/>
 <div className="checkout-grid"><section className="panel stack">
 {step===0&&<><h2>Delivery address</h2><AddressPicker selected={address} onSelect={setAddress}/></>}
 {step===1&&<><h2>Choose a delivery slot</h2><Field label="Delivery date" type="date" min={today()} value={date} onChange={e=>setDate(e.target.value)}/><Slots value={slot} onChange={setSlot}/></>}
 {step===2&&<><h2>Payment method</h2>{methods.map(([key,Icon])=>{
 const disabled=!['CASH_ON_DELIVERY','RAZORPAY_ME'].includes(key)&&!onlineEnabled
 return <label key={key} className={'choice '+(key===method?'chosen ':'')+(disabled?'unavailable':'')}><input type="radio" name="method" checked={key===method} disabled={disabled} onChange={()=>setMethod(key)}/><Icon/>{key==='RAZORPAY_ME'?'Pay via Razorpay.me':label(key)}{disabled&&<small>Unavailable</small>}</label>})}
 {method==='RAZORPAY_ME'?<p>Review the final amount, then pay in a new tab. Return here with your payment ID or UTR. We’ll confirm your order after checking the transaction.</p>:!onlineEnabled&&<p>Razorpay Checkout is unavailable. You can use Razorpay.me or cash on delivery.</p>}</>}
 {step===3&&<><h2>Review your order</h2><h3>{address.fullName}</h3><p>{addressText(address)}<br/>{address.phoneNumber}</p><p>{dateLabel(date)} · {slotLabel(slot)}</p><p>{label(method)}</p><small>We’ll recheck prices and unexpired stock before confirming your order.</small></>}
 <ErrorText>{error}</ErrorText>{uncertain?<p>We couldn’t confirm whether the order was received. <Link className="text-link" to="/orders">Check your orders before trying again</Link></p>:<div className="actions">{step>0?<button disabled={busy} className="btn outline" onClick={()=>next(step-1)}>Back</button>:<Link className="btn outline" to="/cart">Back to cart</Link>}
 {step<3?<button className="btn" disabled={!address||!date||date<today()} onClick={()=>next(step+1)}>Continue</button>:<Submit busy={busy} onClick={confirm}>{method==='CASH_ON_DELIVERY'?'Place order':method==='RAZORPAY_ME'?'Review payment':'Place order & pay'}</Submit>}</div>}
 </section><Summary details coupon={coupon} onCoupon={change}/></div></CartGuard></>
}
