import {useRemote} from '../../hooks/useRemote'
import {orders,deliveries} from '../../services/adminService'
import {PageTitle,Status,Result} from '../../components/UI'
import {Table} from '../../components/AdminUI'
import {Operations} from './ManageOrders'
import {dateLabel,slotLabel} from '../../utils/format'
export default function ManageDeliveries(){
 const query=useRemote(()=>Promise.all([orders(),deliveries()]),[],true,30000)
 return <><PageTitle title="Deliveries" subtitle="Assign confirmed orders and manage dispatch and cash collection."/>
 <Result query={query}>{([list,assigned])=>{
 const byOrder=new Map(assigned.map(d=>[d.orderId,d]))
 return <Table rows={list.filter(o=>byOrder.has(o.orderId)||['CONFIRMED','PACKED'].includes(o.orderStatus))} id="orderId" headers={['Order','Expected','Driver','Phone','Status','Actions']} render={o=>{
  const d=byOrder.get(o.orderId)
  return ['#'+o.orderId,<>{dateLabel(o.expectedDeliveryDate)}<small>{slotLabel(o.deliverySlot)}</small></>,d?.deliveryPersonName||'Unassigned',d?.deliveryPersonPhone,<Status value={d?.deliveryStatus||o.orderStatus}/>,<Operations order={o} delivery={d} refresh={query.refresh} deliveryMode/>]
 }}/>
 }}</Result></>
}
