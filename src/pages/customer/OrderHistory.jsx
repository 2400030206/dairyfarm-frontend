import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Repeat} from 'lucide-react'
import {PageTitle,Result,Empty,Pagination,Status,Photo} from '../../components/UI'
import {useRemote} from '../../hooks/useRemote'
import {history} from '../../services/orderService'
import {useCart} from '../../context/CartContext'
import {dateLabel,money} from '../../utils/format'
export function OrderList({items}){
 const {busy,reorder}=useCart()
 if(!items.length)return <Empty title="No orders yet" detail="Your orders and delivery updates will appear here."><Link className="btn" to="/products">Shop now</Link></Empty>
 return <div className="stack">{items.map(o=><article className="order-row panel" key={o.orderId}>
 <Photo product={o.items[0]}/><div><small>{dateLabel(o.orderDate)} · Order #{o.orderId}</small><h3>{o.items.map(i=>i.productName+' × '+i.quantity).join(', ')}</h3><div className="actions mt-2"><b>{money(o.totalAmount)}</b><Status value={o.paymentStatus==='PENDING_VERIFICATION'?o.paymentStatus:o.orderStatus}/></div></div>
 <div className="actions"><button disabled={busy} className="text-link" onClick={()=>reorder(o)}><Repeat/>Reorder</button><Link className="btn outline small" to={'/orders/'+o.orderId}>{['DELIVERED','CANCELLED'].includes(o.orderStatus)?'View details':'Track order'}</Link></div></article>)}</div>
}
export default function OrderHistory(){
 const [page,set]=useState(0),orders=useRemote(()=>history(page),[page])
 return <><PageTitle title="My orders"><Link className="text-link" to="/payments">Payment history</Link></PageTitle>
 <Result query={orders}>{data=><><OrderList items={data.content}/><Pagination page={page} pages={data.page.totalPages} onChange={set}/></>}</Result></>
}
