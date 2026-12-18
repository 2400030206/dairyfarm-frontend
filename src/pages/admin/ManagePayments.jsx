import {useRemote,useAction} from '../../hooks/useRemote'
import {payments,refund} from '../../services/adminService'
import {useConfirm} from '../../components/ConfirmDialog'
import {Table} from '../../components/AdminUI'
import {PageTitle,Result,Status} from '../../components/UI'
import {dateLabel,label,money} from '../../utils/format'
export function Transactions({items,refresh}){
 const confirm=useConfirm(),{busy,run}=useAction()
 return <Table rows={items} id="paymentId" headers={['Order','Date','Method','Amount','Status','Transaction']} render={p=>['#'+p.orderId,dateLabel(p.paidAt||p.createdAt),label(p.paymentMethod),money(p.amount),<Status value={p.status}/>,<div className="transaction-id">{p.transactionId||'—'}{p.refundId&&<small>{p.refundId}</small>}{refresh&&p.status==='REFUND_PENDING'&&<button className="text-link" disabled={busy} onClick={async()=>{if(await confirm('Request or refresh refund?',money(p.amount)+' for order #'+p.orderId,'Continue'))run(async()=>{await refund(p.orderId);refresh()},'Refund status updated')}}>Manage refund</button>}</div>]}/>
}
export default function ManagePayments(){
 const list=useRemote(payments)
 return <><PageTitle title="Payments"/><Result query={list}>{items=><Transactions items={items} refresh={list.refresh}/>}</Result></>
}
