import {useState} from 'react'
import {Link} from 'react-router-dom'
import {Pencil,Archive,Plus} from 'lucide-react'
import {products} from '../../services/productService'
import {patchProduct,deactivate} from '../../services/adminService'
import {PageTitle,Result,Field,Photo,Submit,Status} from '../../components/UI'
import {Table,SearchBar,CellProduct} from '../../components/AdminUI'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
import {useRemote,useAction} from '../../hooks/useRemote'
import {money,available,today} from '../../utils/format'

export function ProductChange({item,close,refresh}){
 const [mode,setMode]=useState('addQuantity')
 const {busy,run}=useAction(),{p,type}=item
 function submit(e){
   e.preventDefault()
   const fields=Object.fromEntries(new FormData(e.currentTarget))
   const key=type==='price'?'price':mode
   const body={[key]:Number(fields.quantity)}
   if(fields.expiryDate)body.expiryDate=fields.expiryDate
   run(async()=>{await patchProduct(p.productId,type,body);close();refresh()},'Product updated')
 }
 return <Dialog close={close} title={p.productName}><form className="stack" onSubmit={submit}>
 {type==='price'?<Field name="quantity" label="Price (₹)" type="number" min=".01" step=".01" required defaultValue={p.price}/>:<>
 <p>In stock · {p.stockQuantity} {p.unit}</p><Field label="Update type"><select value={mode} onChange={e=>setMode(e.target.value)}><option value="addQuantity">Add units</option><option value="stockQuantity">Set total stock</option></select></Field>
 <Field label={mode==='addQuantity'?'Units to add':'New quantity'} type="number" required min={mode==='addQuantity'?1:0} max={10000000} name="quantity"/>
 <Field label="Expiry date for added units" name="expiryDate" type="date" min={today()} hint="New stock without a date expires at the end of today."/>
 </>}
 <Submit busy={busy}>Update {type}</Submit></form></Dialog>
}
export function ProductTable({rows,refresh,inventory=false}){
 const [edit,setEdit]=useState(null),[q,setQ]=useState('')
 const {run,busy}=useAction(),confirm=useConfirm()
 const filtered=rows.filter(p=>(p.productName+' '+p.category.categoryName).toLowerCase().includes(q.toLowerCase()))
 async function toggle(p){
  if(p.available&&!await confirm('Mark unavailable?',p.productName+' will no longer be available to order.','Mark unavailable'))return
  run(async()=>{await patchProduct(p.productId,'availability',{available:!p.available});refresh()},'Availability updated')
 }
 async function archive(p){
  if(await confirm('Deactivate '+p.productName+'?','This preserves historical orders and stops new sales.','Deactivate'))run(async()=>{await deactivate(p.productId);refresh()},'Product deactivated')
 }
 return <><div className="toolbar"><SearchBar value={q} onChange={setQ} placeholder="Search products or categories"/></div>
 <Table rows={filtered} id="productId" headers={['Product','Category','Price','Stock','Available','Actions']} empty="No matching products" render={p=>[
 <div className="cell-label"><Photo product={p}/><CellProduct p={p}/></div>,p.category.categoryName,
 <button className="text-link" title="Update price" onClick={()=>setEdit({p,type:'price'})}>{money(p.price)}<Pencil/></button>,
 <button className={'text-link '+(!p.stockQuantity?'danger-text':'')} onClick={()=>setEdit({p,type:'stock'})}>{p.stockQuantity} {p.unit}<Pencil/></button>,
 <button role="switch" aria-checked={p.available} aria-label={'Availability of '+p.productName} className="switch" disabled={busy} onClick={()=>toggle(p)}><span/></button>,
 <div className="actions">{inventory?<Link className="text-link" to={'/admin/batches?product='+p.productId}>Batches</Link>:<Link aria-label={'Edit '+p.productName} className="icon tiny" to={'/admin/products/'+p.productId+'/edit'}><Pencil/></Link>}<button className="icon tiny danger-text" disabled={!p.available||busy} aria-label={'Deactivate '+p.productName} onClick={()=>archive(p)}><Archive/></button></div>]}/>
 {edit&&<ProductChange item={edit} close={()=>setEdit(null)} refresh={refresh}/>}</>
}
export default function ManageProducts(){
 const list=useRemote(()=>products())
 return <><PageTitle title="Products" subtitle="Select a price or stock level to update it."><Link className="btn" to="/admin/products/new"><Plus/>Add product</Link></PageTitle>
 <Result query={list}>{rows=><ProductTable rows={rows} refresh={list.refresh}/>}</Result></>
}
