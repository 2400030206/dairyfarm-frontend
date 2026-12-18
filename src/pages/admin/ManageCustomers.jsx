import {useState} from 'react'
import {useRemote} from '../../hooks/useRemote'
import {customers} from '../../services/adminService'
import {Table} from '../../components/AdminUI'
import {PageTitle,Pagination,Result} from '../../components/UI'
export default function ManageCustomers(){
 const [page,setPage]=useState(0),list=useRemote(()=>customers(page),[page])
 return <><PageTitle title="Customers"/><Result query={list}>{data=><><Table size={15} rows={data.content} id="userId" headers={['ID','Full name','Email','Mobile number']} render={u=>[u.userId,u.fullName,u.email,u.mobileNumber]}/><Pagination page={page} pages={data.page.totalPages} onChange={setPage}/></>}</Result></>
}
