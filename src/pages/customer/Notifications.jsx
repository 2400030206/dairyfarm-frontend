import {useState} from 'react'
import {Bell,Check} from 'lucide-react'
import {notifications,readNotice} from '../../services/userService'
import {useRemote,useAction} from '../../hooks/useRemote'
import {useAuth} from '../../context/AuthContext'
import {PageTitle,Pagination,Result,Empty} from '../../components/UI'
import {dateLabel} from '../../utils/format'
export default function Notifications(){
 const {admin}=useAuth(),[page,set]=useState(0)
 const list=useRemote(()=>notifications(admin,page),[admin,page],true,45000),{run,busy}=useAction()
 return <><PageTitle title="Notifications"/><Result query={list}>{d=>d.content.length?<div className="stack">{d.content.map(n=><article className="panel split" key={n.notificationId}><div className="flex gap-4"><Bell color={n.read?'#838c84':'#166534'}/><div><p className={n.read?'':'font-semibold'}>{n.message}</p><small>{dateLabel(n.createdAt,true)}</small></div></div>{!n.read&&<button className="text-link" disabled={busy} onClick={()=>run(async()=>{await readNotice(admin,n.notificationId);list.refresh()})}><Check/>Mark as read</button>}</article>)}<Pagination page={page} pages={d.page.totalPages} onChange={set}/></div>:<Empty title="You’re all caught up"/>}</Result></>
}
