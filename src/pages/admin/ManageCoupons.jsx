import {useState} from 'react'
import {Plus} from 'lucide-react'
import {useAction,useRemote} from '../../hooks/useRemote'
import {coupons,createCoupon} from '../../services/adminService'
import {PageTitle,Result,Field,Submit} from '../../components/UI'
import {Table} from '../../components/AdminUI'
import {Dialog} from '../../components/ConfirmDialog'
import {today,dateLabel,money} from '../../utils/format'
export default function ManageCoupons(){
 const data=useRemote(coupons),{busy,run}=useAction(),[open,setOpen]=useState(false),[kind,setKind]=useState('PERCENTAGE')
 function submit(e){
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.currentTarget))
  for(const n of ['discountValue','minimumOrderAmount','usageLimit'])fields[n]=Number(fields[n])
  run(async()=>{await createCoupon(fields);setOpen(false);data.refresh()},'Coupon created')
 }
 return <><PageTitle title="Coupons"><button className="btn" onClick={()=>setOpen(true)}><Plus/>Create coupon</button></PageTitle>
 <Result query={data}>{rows=><Table rows={rows} headers={['Code','Discount','Minimum','Expires','Used / limit']} id="couponId" render={c=>[c.code,c.discountType==='PERCENTAGE'?c.discountValue+'%':money(c.discountValue),money(c.minimumOrderAmount),dateLabel(c.expiryDate),c.used+' / '+c.usageLimit]}/>}</Result>
 {open&&<Dialog title="Create coupon" close={()=>setOpen(false)}><form className="stack" onSubmit={submit}>
 <Field label="Code" name="code" pattern="[A-Za-z0-9_\-]{2,40}" maxLength={40} minLength={2} required/>
 <Field label="Discount type"><select name="discountType" value={kind} onChange={e=>setKind(e.target.value)}><option value="PERCENTAGE">Percentage</option><option value="FIXED">Fixed amount</option></select></Field>
 <Field label={kind==='PERCENTAGE'?'Discount (%)':'Discount (₹)'} type="number" required step=".01" min=".01" max={kind==='PERCENTAGE'?100:undefined} name="discountValue"/>
 <Field label="Minimum order (₹)" name="minimumOrderAmount" type="number" required min="0" step=".01" defaultValue={0}/>
 <Field label="Usage limit" name="usageLimit" type="number" min="1" required/><Field type="date" label="Expiry date" name="expiryDate" min={today()} required/><Submit busy={busy}>Save coupon</Submit></form></Dialog>}</>
}
