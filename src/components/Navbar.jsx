import {useState,useEffect,useRef} from 'react'
import {Link,NavLink,useNavigate,useLocation} from 'react-router-dom'
import {Search,Heart,ShoppingCart,UserRound,Menu,LogOut,Bell,LayoutDashboard,MapPin,ReceiptText} from 'lucide-react'
import {Brand} from './UI'
import {Dialog} from './ConfirmDialog'
import {useAuth} from '../context/AuthContext'
import {useCart} from '../context/CartContext'
const links=[['/','Home'],['/products','Products'],['/subscriptions','Subscriptions'],['/orders','My Orders'],['/about','About Us'],['/contact','Contact']]
function NavLinks(){return links.map(([path,name])=><NavLink end={path==='/'} key={path} to={path}>{name}</NavLink>)}
export default function Navbar(){
 const {user,admin,home,logout}=useAuth()
 const {count,saved}=useCart()
 const [menu,setMenu]=useState('')
 const navigate=useNavigate(),location=useLocation(),account=useRef(null)
 useEffect(()=>{setMenu('')},[location])
 useEffect(()=>{
  function close(e){if(e.key==='Escape'||(e.type==='pointerdown'&&!account.current?.contains(e.target)))setMenu(m=>m==='profile'?'':m)}
  document.addEventListener('pointerdown',close);document.addEventListener('keydown',close)
  return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('keydown',close)}
 },[])
 const profile=<><Link to={home}><LayoutDashboard/>Dashboard</Link>{!admin&&<><Link to="/profile"><UserRound/>Profile settings</Link><Link to="/addresses"><MapPin/>Addresses</Link><Link to="/notifications"><Bell/>Notifications</Link><Link to="/payments"><ReceiptText/>Payment history</Link></>}<button onClick={()=>{logout();navigate('/');setMenu('')}}><LogOut/>Sign out</button></>
 return <header className="site-header"><div className="wrap topbar">
 <button type="button" className="icon mobile-nav" aria-label="Open navigation" onClick={()=>setMenu('mobile')}><Menu/></button>
 <Brand/><nav className="navlinks" aria-label="Main"><NavLinks/></nav>
 <div className="nav-actions">
 <button className="icon" aria-label="Search products" onClick={()=>setMenu('search')}><Search/></button>
 {!admin&&<><Link className="icon heart-nav" to="/wishlist" aria-label="Wishlist"><Heart/>{saved.length>0&&<i/>}</Link><Link className="icon cart-nav" to="/cart" aria-label={'Cart, '+count+' items'}><ShoppingCart/><b>{count}</b></Link></>}
 {user?<div className="relative" ref={account}><button className="icon user-icon" aria-label="Account menu" aria-expanded={menu==='profile'} onClick={()=>setMenu(menu==='profile'?'':'profile')}><UserRound/></button>{menu==='profile'&&<div className="dropdown">{profile}</div>}</div>:<Link className="btn login-nav" aria-label="Sign in" to="/login"><UserRound/><span>Sign in</span></Link>}
 </div></div>
 {menu==='mobile'&&<Dialog title="Menu" close={()=>setMenu('')}><nav className="mobile-links" onClick={()=>setMenu('')}><NavLinks/>{!admin&&<Link to="/wishlist">Wishlist</Link>}{user?profile:<Link to="/login">Sign in</Link>}</nav></Dialog>}
 {menu==='search'&&<Dialog title="Find a product" close={()=>setMenu('')}><form onSubmit={e=>{e.preventDefault();const q=e.currentTarget.elements.search.value.trim();navigate('/products?q='+encodeURIComponent(q));setMenu('')}}><label className="search-box"><Search/><input autoFocus required name="search" aria-label="Search by product name" placeholder="Try cow milk, butter or paneer"/></label><button className="btn mt-4 w-full">Search products</button></form></Dialog>}</header>
}

