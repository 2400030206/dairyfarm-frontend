import {useState} from 'react'
import {Link} from 'react-router-dom'
import {products} from '../../services/productService'
import {lowStock,expired} from '../../services/adminService'
import {useRemote} from '../../hooks/useRemote'
import {PageTitle,Result} from '../../components/UI'
import {ProductTable} from './ManageProducts'
import {Table} from '../../components/AdminUI'
import {dateLabel} from '../../utils/format'
export default function ManageInventory(){
 const [filter,set]=useState(0),query=useRemote(()=>Promise.all([products(),lowStock(),expired()]))
 return <><PageTitle title="Inventory"><Link className="btn" to="/admin/batches">Manage batches</Link></PageTitle>
 <Result query={query}>{rows=><><div className="chips">{['All products','Low stock','Expired batches'].map((name,i)=><button key={i} aria-pressed={i===filter} onClick={()=>set(i)}>{name} ({rows[i].length})</button>)}</div>
 {filter===2?<Table rows={rows[2]} headers={['Batch','Product','Expired on','Quantity']} id="batchId" empty="No expired stock" render={b=>[b.batchId,rows[0].find(p=>p.productId===b.productId)?.productName,dateLabel(b.expiryDate),b.quantity]}/>:<ProductTable rows={rows[filter]} inventory refresh={query.refresh}/>}</>}</Result></>
}
