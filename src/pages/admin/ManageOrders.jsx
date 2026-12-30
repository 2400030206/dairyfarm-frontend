import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Download} from 'lucide-react'
import {useRemote,useAction} from '../../hooks/useRemote'
import * as admin from '../../services/adminService'
import {invoice} from '../../services/orderService'
import {dateLabel,label,money,cancellable,orderSteps,slotLabel} from '../../utils/format'
import {Table,SearchBar} from '../../components/AdminUI'
import {Result,Status,PageTitle,Field,Submit} from '../../components/UI'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
import {OrderDetails} from '../customer/OrderTracking'
export function Assign({order,delivery,close,refresh}){
 const {busy,run}=useAction()
 function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  run(async()=>{await admin.assign({...data,orderId:order.orderId});close();refresh()},'Delivery assigned')
 }
 return <Dialog title={'Assign delivery · #'+order.orderId} close={close}><form className="stack" onSubmit={submit}>
 <p>{order.deliveryAddress}<br/>{dateLabel(order.expectedDeliveryDate)} · {slotLabel(order.deliverySlot)}</p>
 <Field label="Delivery person" name="deliveryPersonName" maxLength={120} required defaultValue={delivery?.deliveryPersonName}/>
 <Field label="Phone number" name="deliveryPersonPhone" type="tel" required pattern="[6-9][0-9]{9}" title="10-digit Indian mobile number" defaultValue={delivery?.deliveryPersonPhone}/>
 <Submit busy={busy}>Assign delivery</Submit></form></Dialog>
}
export function Operations({order:o,delivery:d,refresh,deliveryMode=false}){
 const {busy,run}=useAction(),confirm=useConfirm()
 const [assigning,set]=useState(false)
 const status=o.orderStatus,id=o.orderId,paid=o.paymentStatus==='PAID'
 const pendingCash=o.paymentMethod==='CASH_ON_DELIVERY'&&!paid&&status==='OUT_FOR_DELIVERY'
 async function perform(task,title,description){
  if(await confirm(title+'?',description||'This changes order #'+id+' and notifies the customer.',title))run(async()=>{await task();refresh()},'Order updated')
 }
 const next={PLACED:'CONFIRMED',CONFIRMED:'PACKED',PACKED:d?'OUT_FOR_DELIVERY':null,OUT_FOR_DELIVERY:paid?'DELIVERED':null}[status]
 const action={CONFIRMED:'Confirm order',PACKED:'Mark packed',OUT_FOR_DELIVERY:'Dispatch',DELIVERED:'Confirm delivery'}[next]
 return <div className="actions">
 {['CONFIRMED','PACKED'].includes(status)&&<button className="btn outline small" onClick={()=>set(true)}>{d?'Reassign':'Assign delivery'}</button>}
 {assigning&&<Assign order={o} delivery={d} close={()=>set(false)} refresh={refresh}/>}
 {next&&<button className="btn small" disabled={busy} onClick={()=>perform(()=>deliveryMode&&d&&['OUT_FOR_DELIVERY','DELIVERED'].includes(next)?admin.dispatch(d.deliveryId,next):admin.updateOrder(id,next),action)}>{action}</button>}
 {pendingCash&&<button className="btn small" disabled={busy} onClick={()=>perform(()=>admin.cash(id),'Confirm COD collection','Confirm you received '+money(o.totalAmount)+' in cash.')}>Confirm COD collection</button>}
 {cancellable(status)&&o.paymentStatus!=='UNDER_VERIFICATION'&&<button className="text-link danger-text" disabled={busy} onClick={()=>perform(()=>admin.updateOrder(id,'CANCELLED'),'Cancel order','Stock will be released. Paid orders will require a refund.')}>Cancel order</button>}
 {o.paymentMethod==='RAZORPAY_LINK'&&['UNDER_VERIFICATION','REFUND_PENDING'].includes(o.paymentStatus)&&<Link className="text-link" to="/admin/payments">Review in Payments</Link>}
 {o.paymentMethod!=='RAZORPAY_LINK'&&o.paymentStatus==='REFUND_PENDING'&&<button className="text-link" disabled={busy} onClick={()=>perform(()=>admin.refund(id),'Request or check refund','Initiate or check a full refund of '+money(o.totalAmount)+'.')}>Manage refund</button>}
 </div>
}
export default function ManageOrders(){
 const query=useRemote(()=>Promise.all([admin.orders(),admin.deliveries()]),[],true,30000)
 const [q,setQ]=useState(''),[status,setStatus]=useState(''),[payment,setPayment]=useState(''),[date,setDate]=useState(''),[selected,select]=useState(null)
 const {busy,run}=useAction()
 const [orders=[],deliveries=[]]=query.data||[]
 const matches=orders.filter(o=>(!q||[o.customerName,o.customerEmail,o.orderNumber,o.orderId].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!status||o.orderStatus===status)&&(!payment||o.paymentStatus===payment)&&(!date||new Date(o.orderDate).toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})===date))
 const order=orders.find(o=>o.orderId===selected),delivery=deliveries.find(d=>d.orderId===selected)
 return <><PageTitle title="Orders" subtitle="Open an order to update its status, delivery or payment."/>
 <div className="toolbar"><SearchBar value={q} onChange={setQ} placeholder="Search customer or order"/>
 <select aria-label="Order status" value={status} onChange={e=>setStatus(e.target.value)}><option value="">All statuses</option>{['PENDING_PAYMENT',...orderSteps,'CANCELLED'].map(s=><option key={s} value={s}>{label(s)}</option>)}</select>
 <select aria-label="Payment status" value={payment} onChange={e=>setPayment(e.target.value)}><option value="">All payments</option>{['PENDING','UNDER_VERIFICATION','PAID','REJECTED','FAILED','REFUND_PENDING','REFUNDED'].map(s=><option key={s} value={s}>{label(s)}</option>)}</select>
 <input type="date" aria-label="Order date" value={date} onChange={e=>setDate(e.target.value)}/></div>
 <Result query={query}>{()=><Table rows={matches} id="orderId" headers={['Order','Customer','Placed on','Total','Status','Payment','Actions']} render={o=>['#'+o.orderId,o.customerName,dateLabel(o.orderDate),money(o.totalAmount),<Status value={o.orderStatus}/>,<Status value={o.paymentStatus}/>,<button className="text-link" onClick={()=>select(o.orderId)}>View order</button>]}/>}</Result>
 {order&&<Dialog wide title={'Order #'+order.orderId} close={()=>select(null)}><div className="stack"><small>{order.orderNumber}</small><p>{order.customerName} · {order.customerEmail}</p><OrderDetails order={order}/>
 {delivery&&<p>Assigned to {delivery.deliveryPersonName} · {delivery.deliveryPersonPhone}</p>}
 <Operations order={order} delivery={delivery} refresh={query.refresh}/>
 <button className="text-link" disabled={busy} onClick={()=>run(()=>invoice(order))}><Download/>Download invoice</button></div></Dialog>}</>
}
