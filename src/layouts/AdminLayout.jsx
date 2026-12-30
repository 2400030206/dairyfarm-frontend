import {useState,useEffect,Suspense} from 'react'
import {NavLink,Link,Outlet,useLocation,useNavigate} from 'react-router-dom'
import {LayoutDashboard,Package,Tags,Boxes,CalendarClock,ShoppingBasket,Users,WalletCards,Truck,Milk,TicketPercent,Star,Bell,ChartColumn,Settings,LogOut,Menu,PanelLeftClose,PanelLeftOpen,UserRound,MilkOff,Factory,Store,X} from 'lucide-react'
import {Brand} from '../components/UI'
import SkeletonLoader from '../components/SkeletonLoader'
import {Dialog} from '../components/ConfirmDialog'
import {useAuth} from '../context/AuthContext'
import './admin.css'
const menu=[['dashboard',LayoutDashboard,'Dashboard'],['products',Package,'Products'],['categories',Tags,'Categories'],['inventory',Boxes,'Inventory'],['batches',CalendarClock,'Product batches'],['orders',ShoppingBasket,'Orders'],['customers',Users,'Customers'],['payments',WalletCards,'Payment Management'],['deliveries',Truck,'Deliveries'],['subscriptions',Milk,'Subscriptions'],['coupons',TicketPercent,'Coupons'],['reviews',Star,'Reviews'],['notifications',Bell,'Notifications'],['production',Factory,'Milk production'],['reports',ChartColumn,'Sales reports'],['settings',Settings,'Settings']]
export default function AdminLayout(){
 const [collapsed,setCollapsed]=useState(false),[drawer,setDrawer]=useState(false),[account,setAccount]=useState(false)
 const {pathname}=useLocation(),navigate=useNavigate(),{logout}=useAuth()
 useEffect(()=>{setDrawer(false);setAccount(false)},[pathname])
 function exit(){logout();navigate('/login',{replace:true})}
 const nav=<nav aria-label="Admin navigation">{menu.map(([url,Icon,title])=><NavLink key={url} aria-label={title} title={title} to={'/admin/'+url} onClick={()=>setDrawer(false)}><Icon/><span>{title}</span></NavLink>)}<button title="Sign out" onClick={exit}><LogOut/><span>Sign out</span></button></nav>
 return <div className={'admin-shell '+(collapsed?'compact':'')}><a className="skip-link" href="#workspace">Skip to content</a><aside className="admin-side"><Brand/>{nav}</aside>
 <div className="admin-main"><header className="admin-top"><button className="icon fold" onClick={()=>setCollapsed(!collapsed)} aria-label="Toggle sidebar">{collapsed?<PanelLeftOpen/>:<PanelLeftClose/>}</button>
 <button className="icon admin-menu" aria-label="Open admin navigation" onClick={()=>setDrawer(true)}><Menu/></button><span>Farm management</span>
 <Link className="icon ml-auto" title="View storefront" aria-label="View storefront" to="/"><Store/></Link><Link to="/admin/notifications" aria-label="Notifications" className="icon"><Bell/></Link>
 <button className="icon user-icon" aria-label="Admin profile menu" onClick={()=>setAccount(true)}><UserRound/></button></header>
 <main id="workspace" className="admin-content" key={pathname}><Suspense fallback={<SkeletonLoader/>}><Outlet/></Suspense></main></div>
 {drawer&&<Dialog title="DairyConnect" close={()=>setDrawer(false)}><div className="admin-drawer">{nav}</div></Dialog>}
 {account&&<Dialog title="Administrator" close={()=>setAccount(false)}><div className="mobile-links"><Link to="/admin/settings"><Settings/>Settings</Link><Link to="/"><Store/>Storefront</Link><button onClick={exit}><LogOut/>Sign out</button></div></Dialog>}</div>
}
