import {useState} from 'react'
import {useSearchParams} from 'react-router-dom'
import {Plus} from 'lucide-react'
import {products} from '../../services/productService'
import {addBatch,batches,patchProduct} from '../../services/adminService'
import {useRemote,useAction} from '../../hooks/useRemote'
import {PageTitle,Result,Field,Status,Submit,Empty} from '../../components/UI'
import {Dialog} from '../../components/ConfirmDialog'
import {Table,ProductSelect} from '../../components/AdminUI'
import {dateLabel,today} from '../../utils/format'
export default function ManageBatches(){
 const [params,set]=useSearchParams(),list=useRemote(()=>products())
 const id=params.get('product')||list.data?.[0]?.productId,query=useRemote(()=>batches(id),[id],!!id)
 const [edit,setEdit]=useState(null),{run,busy}=useAction()
 function submit(e){
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.currentTarget))
  run(async()=>{
   if(edit.batchId)await patchProduct(id,'batches/'+edit.batchId,values)
   else await addBatch(id,{...values,quantity:Number(values.quantity)})
   setEdit(null);query.refresh()
  },'Batch saved')
 }
 return <><PageTitle title="Product batches"><button className="btn" disabled={!id} onClick={()=>setEdit({})}><Plus/>Add batch</button></PageTitle>
 <Result query={list}>{rows=>rows.length?<div className="toolbar"><ProductSelect products={rows} value={id} onChange={product=>set({product})}/></div>:<Empty title="Add products first"/>}</Result>
 <Result query={query}>{rows=><Table rows={rows} headers={['Batch','Quantity','Manufactured','Expiry date','Status','Actions']} id="batchId" render={b=>[b.batchId,b.quantity,dateLabel(b.manufacturingDate),dateLabel(b.expiryDate),<Status value={b.expired?'EXPIRED':b.quantity?'AVAILABLE':'DEPLETED'}/>,<button disabled={b.expired||!b.quantity} className="text-link" onClick={()=>setEdit(b)}>Correct dates</button>]}/>}</Result>
 {edit&&<Dialog title={edit.batchId?'Correct batch dates':'Add batch'} close={()=>setEdit(null)}><form className="stack" onSubmit={submit}>
 {edit.batchId?<p>Only unexpired batches that have never supplied an order can be corrected.</p>:<Field label="Quantity" type="number" min={1} max={10000000} required name="quantity"/>}
 <Field name="manufacturingDate" label="Manufacturing date" defaultValue={edit.manufacturingDate||today()} max={today()} type="date" required/>
 <Field name="expiryDate" label="Expiry date" defaultValue={edit.expiryDate} type="date" min={edit.batchId?undefined:today()} required/>
 <Submit busy={busy}>Save batch</Submit></form></Dialog>}</>
}
