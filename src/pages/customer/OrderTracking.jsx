import {Link,useParams} from 'react-router-dom'
import {Download} from 'lucide-react'
import {useRemote,useAction} from '../../hooks/useRemote'
import {PageTitle,Result,Status,Photo} from '../../components/UI'
import {useConfirm} from '../../components/ConfirmDialog'
import OrderTimeline from '../../components/OrderTimeline'
import {tracking,cancel,invoice} from '../../services/orderService'
import {dateLabel,slotLabel,cancellable,label,money} from '../../utils/format'
export function OrderDetails({order}){
 return <div className="stack"><div className="split"><h3>Items</h3><Status value={order.orderStatus}/></div>
 {order.items.map(i=><div className="mini-line" key={i.productId}><Photo product={i}/><span>{i.productName}<small>{i.quantity} × {money(i.unitPrice)}</small></span><b>{money(i.subtotal)}</b></div>)}
 {order.discount>0&&<div className="split">Discount <b>−{money(order.discount)}</b></div>}
 <div className="split summary-total"><b>Order total</b><b>{money(order.totalAmount)}</b></div>
 <div className="split"><span>{label(order.paymentMethod)}</span><Status value={order.paymentStatus}/></div>
 {order.submittedReference&&<p className="receipt-ref">Reference · {order.submittedReference}</p>}
 {order.transactionId&&<p className="receipt-ref">Transaction · {order.transactionId}</p>}
 {order.rejectionReason&&<p className="receipt-ref">Reason · {order.rejectionReason}</p>}
 <h3>Delivery details</h3><p>{order.deliveryAddress}</p><p>{dateLabel(order.expectedDeliveryDate)} · {slotLabel(order.deliverySlot)}</p></div>
}
export default function OrderTracking(){
 const {id}=useParams(),query=useRemote(()=>tracking(id),[id],true,20000)
 const {busy,run}=useAction(),confirm=useConfirm()
 return <Result query={query}>{({order,history,delivery})=><><PageTitle title="Track order" subtitle={order.orderNumber+' · '+dateLabel(order.orderDate,true)}><Link className="text-link" to="/orders">All orders</Link></PageTitle>
 <div className="two-grid items-start"><div className="panel stack"><h2>Order updates</h2><OrderTimeline order={order} history={history}/>
 {delivery&&<p>Assigned to {delivery.deliveryPersonName} · <a className="text-link" href={'tel:'+delivery.deliveryPersonPhone}>{delivery.deliveryPersonPhone}</a></p>}
 <small>Refreshes every 20 seconds while this page is visible.</small></div>
 <section className="panel stack"><OrderDetails order={order}/><div className="actions">
 {order.paymentStatus==='UNDER_VERIFICATION'?<p>We’re checking your receipt. Please don’t pay again. <Link className="text-link" to="/payments">View reference</Link></p>:
  order.orderStatus==='PENDING_PAYMENT'&&<Link className="btn" to={'/payment/'+id}>Review payment</Link>}
 {order.paymentMethod==='RAZORPAY_LINK'&&order.orderStatus==='CANCELLED'&&<Link className="text-link" to="/payments">View payment details</Link>}
 <button className="btn small outline" disabled={busy} onClick={()=>run(()=>invoice(order))}><Download/>Download invoice</button>
 {order.paymentStatus!=='UNDER_VERIFICATION'&&cancellable(order.orderStatus)&&<button className="text-link danger-text" disabled={busy} onClick={async()=>{if(await confirm('Cancel this order?',order.paymentMethod==='RAZORPAY_LINK'&&order.paymentStatus==='PENDING'?'If you already paid, go back and submit your reference instead. Cancelling releases your stock.':'Reserved stock will be released. Paid orders will be queued for refund.','Cancel order'))run(async()=>{await cancel(id);query.refresh()},'Order cancelled')}}>Cancel order</button>}</div>
 {order.orderStatus==='DELIVERED'&&order.items.map(i=><Link className="text-link" key={i.productId} to={'/products/'+i.productId}>Review {i.productName}</Link>)}</section></div></>}</Result>
}
