import {Link} from 'react-router-dom'
import {Heart,MapPin,Bell,CalendarDays,UserRound,ReceiptText} from 'lucide-react'
import {useRemote} from '../../hooks/useRemote'
import {profile,notifications,addresses} from '../../services/userService'
import {history} from '../../services/orderService'
import {plans} from '../../services/subscriptionService'
import {useCart} from '../../context/CartContext'
import {PageTitle,Result} from '../../components/UI'
import {dateLabel,slotLabel} from '../../utils/format'
import {OrderList} from './OrderHistory'
export default function Dashboard(){
 const {saved}=useCart()
 const me=useRemote(profile),orders=useRemote(()=>history(0,4)),subs=useRemote(()=>plans(false)),address=useRemote(addresses),messages=useRemote(()=>notifications(false))
 const active=subs.data?.filter(s=>s.subscriptionStatus==='ACTIVE')
 const next=active?.slice().sort((a,b)=>a.nextDeliveryDate.localeCompare(b.nextDeliveryDate))[0]
 return <><PageTitle title={me.data?'Welcome, '+me.data.fullName.split(' ')[0]:'My dashboard'}><Link className="btn" to="/products">Shop products</Link></PageTitle>
 <div className="dashboard-links">{[[CalendarDays,'Subscriptions','/subscriptions',active?.length],[MapPin,'Addresses','/addresses',address.data?.length],[Heart,'Wishlist','/wishlist',saved.length],[Bell,'Notifications','/notifications',messages.data?.page.totalElements],[UserRound,'Profile settings','/profile'],[ReceiptText,'Payments','/payments']].map(([Icon,name,url,count])=><Link className="panel" key={url} to={url}><Icon/> {name} <b>{count}</b></Link>)}</div>
 {next&&<div className="notice my-6">Next milk delivery · {next.quantity} × {next.productName} on {dateLabel(next.nextDeliveryDate)}, {slotLabel(next.deliverySlot)}. <Link to="/subscriptions" className="text-link">Manage plan</Link></div>}
 <div className="section-head split mt-10"><h2>Recent orders</h2><Link className="text-link" to="/orders">Order history</Link></div>
 <Result query={orders}>{d=><OrderList items={d.content}/>}</Result></>
}
