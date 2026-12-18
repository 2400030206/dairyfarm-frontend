import {Link,useParams,Navigate} from 'react-router-dom'
import {CircleCheck} from 'lucide-react'
import {motion} from 'framer-motion'
import {Steps} from './CheckoutPage'
import {useRemote} from '../../hooks/useRemote'
import {getOrder} from '../../services/orderService'
import {Result} from '../../components/UI'
import {money,dateLabel,slotLabel} from '../../utils/format'
export default function OrderSuccess(){
 const {id}=useParams(),query=useRemote(()=>getOrder(id),[id])
 return <Result query={query}>{order=>['PENDING_PAYMENT','CANCELLED'].includes(order.orderStatus)?<Navigate to={'/orders/'+id} replace/>:<><Steps current={4}/><section className="panel result-box stack">
 <motion.div initial={{scale:.7}} animate={{scale:1}}><CircleCheck size={58}/></motion.div>
 <h1>{order.paymentStatus==='SUCCESS'?'Payment successful':'Order confirmed'}</h1>
 <p>Order {order.orderNumber}</p><p>{dateLabel(order.expectedDeliveryDate)} · {slotLabel(order.deliverySlot)}</p>
 {order.discount>0&&<p>Coupon discount {money(order.discount)}</p>}<h3>{order.paymentStatus==='SUCCESS'?'Paid':'Due on delivery'} · {money(order.totalAmount)}</h3>
 <Link className="btn" to={'/orders/'+id}>Track order</Link><Link className="text-link" to="/products">Continue shopping</Link></section></>}</Result>
}
