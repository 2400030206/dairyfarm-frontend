import {useState} from 'react'
import {MapPin,Plus,Check} from 'lucide-react'
import {useAction,useRemote} from '../../hooks/useRemote'
import * as service from '../../services/userService'
import {addressText} from '../../utils/format'
import {Result,Empty,Field,Submit,PageTitle} from '../../components/UI'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
export function AddressForm({item={},onSave,close}){
 const {busy,run}=useAction()
 function submit(e){
  e.preventDefault()
  const values=Object.fromEntries(new FormData(e.currentTarget))
  values.defaultAddress=!!values.defaultAddress
  run(async()=>{const saved=await service.saveAddress(values,item.addressId);onSave(saved);close()},'Address saved')
 }
 return <Dialog title={item.addressId?'Edit address':'New delivery address'} close={close}><form onSubmit={submit} className="form-grid">
 {[['fullName','Full name'],['phoneNumber','Phone number','[6-9][0-9]{9}'],['houseNumber','House or flat number'],['street','Street'],['city','City'],['state','State'],['pincode','Pincode','[1-9][0-9]{5}'],['landmark','Landmark (optional)']].map(([name,caption,pattern])=><Field key={name} label={caption} name={name} pattern={pattern} title={pattern?(name==='pincode'?'Enter a valid six-digit pincode':'Enter a valid ten-digit mobile number'):undefined} inputMode={pattern?'numeric':undefined} defaultValue={item[name]||''} maxLength={120} required={name!=='landmark'}/>)}
 <label className="check col-span-full"><input type="checkbox" name="defaultAddress" defaultChecked={item.defaultAddress}/>Use as default address</label><Submit className="col-span-full" busy={busy}>Save address</Submit></form></Dialog>
}
export function AddressPicker({selected,onSelect}){
 const list=useRemote(service.addresses)
 const [edit,setEdit]=useState(null)
 return <><Result query={list}>{addresses=><div className="stack">{addresses.length===0&&<p>Add an address for your delivery.</p>}{addresses.map(a=><div key={a.addressId} className={'choice address-choice '+(selected?.addressId===a.addressId?'chosen':'')}><label><input type="radio" name="address" checked={selected?.addressId===a.addressId} onChange={()=>onSelect(a)}/><span><b>{a.fullName}{a.defaultAddress?' · Default':''}</b><small>{addressText(a)}</small><small>{a.phoneNumber}</small></span></label><button type="button" className="text-link" onClick={()=>setEdit(a)}>Edit</button></div>)}</div>}</Result>
 <button type="button" className="text-link mt-4" onClick={()=>setEdit({})}><Plus/>Add address</button>
 {edit&&<AddressForm item={edit} close={()=>setEdit(null)} onSave={saved=>{onSelect(saved);list.refresh()}}/>}</>
}
export default function Addresses(){
 const list=useRemote(service.addresses),[edit,setEdit]=useState(null),{run,busy}=useAction(),confirm=useConfirm()
 return <><PageTitle title="Saved addresses"><button className="btn" onClick={()=>setEdit({})}><Plus/>Add address</button></PageTitle><Result query={list}>{items=>items.length?<div className="two-grid">{items.map(a=><article key={a.addressId} className="panel stack"><h3 className="flex items-center gap-2"><MapPin/>{a.fullName}</h3><p>{addressText(a)}<br/>{a.phoneNumber}</p><div className="actions">{a.defaultAddress?<span className="positive">Default</span>:<button className="text-link" disabled={busy} onClick={()=>run(async()=>{await service.makeDefault(a.addressId);list.refresh()},'Default address changed')}>Set default</button>}<button className="text-link" onClick={()=>setEdit(a)}>Edit</button><button className="text-link danger-text" onClick={async()=>{if(await confirm('Delete address?',addressText(a),'Delete'))run(async()=>{await service.deleteAddress(a.addressId);list.refresh()},'Address removed')}}>Delete</button></div></article>)}</div>:<Empty title="No saved addresses"/>}</Result>
 {edit&&<AddressForm item={edit} onSave={list.refresh} close={()=>setEdit(null)}/>}</>
}
