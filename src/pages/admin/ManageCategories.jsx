import {useState} from 'react'
import {Plus} from 'lucide-react'
import {useRemote,useAction} from '../../hooks/useRemote'
import {categories} from '../../services/productService'
import {saveCategory,deleteCategory} from '../../services/adminService'
import {PageTitle,Result,Field,Submit} from '../../components/UI'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
import {Table} from '../../components/AdminUI'
export default function ManageCategories(){
 const query=useRemote(categories),[edit,set]=useState(null),{run,busy}=useAction(),confirm=useConfirm()
 function submit(e){
  e.preventDefault()
  const name=e.currentTarget.elements.categoryName.value.trim()
  run(async()=>{await saveCategory(name,edit.categoryId);set(null);query.refresh()},'Category saved')
 }
 return <><PageTitle title="Categories"><button className="btn" onClick={()=>set({})}><Plus/>Add category</button></PageTitle>
 <Result query={query}>{rows=><Table headers={['ID','Category','Actions']} rows={rows} id="categoryId" render={c=>[c.categoryId,c.categoryName,<div className="actions"><button className="text-link" onClick={()=>set(c)}>Edit</button><button className="text-link danger-text" disabled={busy} onClick={async()=>{if(await confirm('Delete '+c.categoryName+'?','Only unused categories can be deleted.','Delete'))run(async()=>{await deleteCategory(c.categoryId);query.refresh()},'Category deleted')}}>Delete</button></div>]}/>}</Result>
 {edit&&<Dialog title={edit.categoryId?'Edit category':'Add category'} close={()=>set(null)}><form className="stack" onSubmit={submit}><Field label="Category name" name="categoryName" defaultValue={edit.categoryName} maxLength={80} required/><Submit busy={busy}>Save category</Submit></form></Dialog>}</>
}
