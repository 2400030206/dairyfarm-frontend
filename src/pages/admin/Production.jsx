import {useState} from 'react'
import {Plus} from 'lucide-react'
import {production,recordProduction} from '../../services/adminService'
import {useAction,useRemote} from '../../hooks/useRemote'
import {PageTitle,Result,Field,Submit} from '../../components/UI'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
import {Table} from '../../components/AdminUI'
import {dateLabel,today,offsetDate} from '../../utils/format'
export default function Production(){
 const [start,setStart]=useState(offsetDate(today(),-29)),[end,setEnd]=useState(today()),[edit,setEdit]=useState(null)
 const list=useRemote(()=>production(start,end),[start,end],!!start&&!!end)
 const {run,busy}=useAction(),confirm=useConfirm()
 async function submit(e){
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.currentTarget))
  for (const n of ['cowMilkLitres','buffaloMilkLitres','wastedLitres'])values[n]=Number(values[n])
  if(!await confirm('Save production for '+dateLabel(values.productionDate)+'?','Any existing entry for this date will be replaced.','Save production'))return
  run(async()=>{await recordProduction(values);setEdit(null);list.refresh()},'Production recorded')
 }
 return <><PageTitle title="Milk production" subtitle="Daily quantities in litres"><button className="btn" onClick={()=>setEdit({})}><Plus/>Record production</button></PageTitle>
 <div className="toolbar"><Field type="date" label="Start" value={start} max={end} onChange={e=>setStart(e.target.value)}/><Field type="date" label="End" value={end} min={start} max={today()} onChange={e=>setEnd(e.target.value)}/></div>
 <Result query={list}>{rows=><Table rows={rows} id="productionId" headers={['Date','Cow milk','Buffalo milk','Waste','Net litres','Actions']} render={p=>[dateLabel(p.productionDate),p.cowMilkLitres,p.buffaloMilkLitres,p.wastedLitres,p.netLitres,<button className="text-link" onClick={()=>setEdit(p)}>Edit</button>]}/>}</Result>
 {edit&&<Dialog title="Daily production" close={()=>setEdit(null)}><form className="stack" onSubmit={submit}><Field label="Production date" type="date" name="productionDate" readOnly={!!edit.productionId} max={today()} defaultValue={edit.productionDate||today()} required/>
 {['cowMilkLitres','buffaloMilkLitres','wastedLitres'].map((n,i)=><Field key={n} name={n} type="number" label={['Cow milk (L)','Buffalo milk (L)','Waste (L)'][i]} required min={0} step=".001" defaultValue={edit[n]??0}/>)}
 <Submit busy={busy}>Save entry</Submit></form></Dialog>}</>
}
