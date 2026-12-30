import {useState} from 'react'
import {Link} from 'react-router-dom'
import {useRemote} from '../../hooks/useRemote'
import {paymentHistory} from '../../services/paymentService'
import {PageTitle,Result,Status,Empty,Pagination} from '../../components/UI'
import {dateLabel,label,money} from '../../utils/format'
export default function PaymentHistory(){
 const [page,set]=useState(0),query=useRemote(()=>paymentHistory(page),[page])
 return <><PageTitle title="Payment history"/><Result query={query}>{data=>data.content.length?<div className="stack">
 {data.content.map(p=><div className="panel split" key={p.paymentId}>
  <div className="receipt-ref">
   <Link className="text-link" to={'/orders/'+p.orderId}>Order #{p.orderId}</Link>
   <p>{label(p.paymentMethod)} · {dateLabel(p.paidAt||p.createdAt)}</p>
   {p.submittedReference&&<p>Submitted reference · {p.submittedReference}</p>}
   {p.transactionId&&<p>Transaction · {p.transactionId}</p>}
   {p.rejectionReason&&<p>Reason · {p.rejectionReason}</p>}
   {p.refundId&&<p>Refund · {p.refundId}</p>}
   {p.paymentMethod==='RAZORPAY_LINK'&&p.status==='PENDING'&&<Link className="text-link" to={'/payment/'+p.orderId}>Review payment</Link>}
  </div><b>{money(p.amount)}</b><Status value={p.status}/>
 </div>)}
 <Pagination page={page} pages={data.page.totalPages} onChange={set}/></div>:<Empty title="No transactions yet"/>}</Result></>
}
