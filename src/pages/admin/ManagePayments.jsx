import {useRemote,useAction} from '../../hooks/useRemote'
import {useState} from 'react'
import {payments,refund,reviewRazorpayMe} from '../../services/adminService'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
import {Table} from '../../components/AdminUI'
import {PageTitle,Result,Status,Field,Submit,ErrorText} from '../../components/UI'
import {dateLabel,label,money,exactMoney} from '../../utils/format'

function Review({payment:p,close,refresh}){
 const refunding=p.status==='REFUND_PENDING'
 const [rejecting,setRejecting]=useState(false)
 const [error,setError]=useState('')
 const {busy,run}=useAction()
 const action=refunding?'refund':rejecting?'reject':'verify'
 const title=refunding?'Record full refund':rejecting?'Reject payment':'Verify payment'
 function submit(e){
  e.preventDefault()
  const details=Object.fromEntries(new FormData(e.currentTarget))
  if(action==='verify')details.captured=details.captured==='on'
  setError('')
  run(async()=>{
   try{
    await reviewRazorpayMe(p.orderId,action,details)
    close()
    refresh()
   }catch(e){setError(e.message)}
  })
 }
 return <Dialog title={title+' · #'+p.orderId} close={()=>{if(!busy)close()}}>
  <form key={action} className="stack" onSubmit={submit}>
   <div className="receipt-total">
    <b>{exactMoney(p.amount)} · Razorpay.me</b>
    <span>Order note</span><code>{p.orderNumber}</code>
    <span>{refunding?'Payment ID':'Customer reference'}</span>
    <code>{refunding?p.transactionId:p.submittedReference}</code>
    {p.submittedAt&&<small>Submitted {dateLabel(p.submittedAt,true)} IST</small>}
   </div>
   {rejecting?<><p>Reject only after checking the dashboard. This cancels the order and releases the stock. Handle any money received separately in Razorpay.</p>
    <Field label="Reason shown to customer" name="reason" required maxLength={250}/></>:<>
    <p>Open the <a className="text-link" href="https://dashboard.razorpay.com/" target="_blank" rel="noopener noreferrer">live Razorpay dashboard</a>. {refunding?'Process the refund in Razorpay first. Enter the processed refund details below.':'Find the captured transaction and enter its details below. Leave the order pending if anything is unclear.'}</p>
    <Field label="Amount in INR" name="amount" type="number" min="1" step="0.01" required/>
    {!refunding&&<Field label="Order number from payment note" name="orderNumber" required autoComplete="off"/>}
    <Field label="Razorpay payment ID" name="transactionId" placeholder="pay_…" pattern="pay_[A-Za-z0-9]{6,80}" required autoComplete="off"/>
    {!refunding&&!p.submittedReference?.startsWith('pay_')&&<Field label="Bank reference or UTR" name="utr" pattern="[A-Za-z0-9]{6,35}" required autoComplete="off"/>}
    {refunding?<Field label="Processed refund ID" name="refundId" placeholder="rfnd_…" pattern="rfnd_[A-Za-z0-9]{6,80}" required/>:
     <label className="check"><input type="checkbox" name="captured" required/>I verified this INR payment is captured and has no refund in Razorpay.</label>}
   </>}
   <ErrorText>{error}</ErrorText>
   <Submit className={rejecting?'danger':''} busy={busy}>{refunding?title:rejecting?'Reject and cancel order':'Verify and confirm order'}</Submit>
   {!refunding&&<button type="button" className="text-link" disabled={busy} onClick={()=>{setError('');setRejecting(!rejecting)}}>{rejecting?'Back to verification':'Reject a mismatched reference'}</button>}
  </form>
 </Dialog>
}

export function Transactions({items,refresh}){
 const confirm=useConfirm(),{busy,run}=useAction()
 const [selected,select]=useState(null)
 return <><Table rows={items} id="paymentId" headers={['Order','Date','Method','Amount','Status','Transaction']} render={p=>[
  '#'+p.orderId,dateLabel(p.paidAt||p.createdAt),label(p.paymentMethod),money(p.amount),<Status value={p.status}/>,
  <div className="transaction-id">
   {p.transactionId||'—'}
   {p.submittedReference&&<small>Submitted · {p.submittedReference}</small>}
   {p.rejectionReason&&<small>{p.rejectionReason}</small>}
   {p.refundId&&<small>{p.refundId}</small>}
   {refresh&&p.paymentMethod==='RAZORPAY_ME'&&['PENDING_VERIFICATION','REFUND_PENDING'].includes(p.status)&&
    <button className="text-link" onClick={()=>select(p)}>{p.status==='REFUND_PENDING'?'Record refund':'Review payment'}</button>}
   {refresh&&p.paymentMethod!=='RAZORPAY_ME'&&p.status==='REFUND_PENDING'&&<button className="text-link" disabled={busy} onClick={async()=>{if(await confirm('Request or refresh refund?',money(p.amount)+' for order #'+p.orderId,'Continue'))run(async()=>{await refund(p.orderId);refresh()},'Refund status updated')}}>Manage refund</button>}
  </div>
 ]}/>
 {selected&&<Review payment={selected} close={()=>select(null)} refresh={refresh}/>}</>
}
export default function ManagePayments(){
 const list=useRemote(payments,[],true,30000)
 const [pending,setPending]=useState(false)
 return <><PageTitle title="Payments"><label className="check"><input type="checkbox" checked={pending} onChange={e=>setPending(e.target.checked)}/>Pending verification only</label></PageTitle>
 <Result query={list}>{items=><Transactions items={pending?items.filter(p=>p.status==='PENDING_VERIFICATION'):items} refresh={list.refresh}/>}</Result></>
}
