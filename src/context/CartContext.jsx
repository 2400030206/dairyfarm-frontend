import {createContext,useContext,useState,useEffect,useRef} from 'react'
import {useNavigate,useLocation} from 'react-router-dom'
import toast from 'react-hot-toast'
import {useAuth} from './AuthContext'
import * as service from '../services/cartService'
import {useAction} from '../hooks/useRemote'
const Cart=createContext(null)
export const useCart=()=>useContext(Cart)
const empty={items:[],total:0}
export function CartProvider({children}){
 const {user,admin,checking}=useAuth()
 const navigate=useNavigate(), location=useLocation()
 const [cart,setCart]=useState(empty),[saved,setSaved]=useState([])
 const [loading,setLoading]=useState(false),[error,setError]=useState('')
 const [wishError,setWishError]=useState('')
 const {busy,run}=useAction()
 const generation=useRef(0)
 async function reload(){
  const id=++generation.current
  if(!user||admin) {setCart(empty);setSaved([]);setError('');setLoading(false);return}
  setLoading(true)
  setError('');setWishError('')
  await Promise.all([service.cart().then(d=>{if(id===generation.current)setCart(d)}).catch(e=>{if(id===generation.current)setError(e.message)}),
  service.wishlist().then(d=>{if(id===generation.current)setSaved(d)}).catch(e=>{if(id===generation.current)setWishError(e.message)})])
  if(id===generation.current)setLoading(false)
 }
 useEffect(()=>{reload();return ()=>{generation.current++}},[user])
 function shopper(action){
  if(admin){toast.error('Sign in with a customer account to shop.');return false}
  if(!user){navigate('/login',{state:{from:location.pathname+location.search,action}});return false}
  return true
 }
 function add(p,qty=1,buy=false){
   if(!shopper({type:buy?'buy':'add',productId:p.productId,name:p.productName,qty}))return
   return run(async()=>{const next=await service.add(p.productId,qty);setCart(next);if(buy)navigate('/checkout')},buy?null:p.productName+' added to cart')
 }
 function update(id,qty){return run(async()=>setCart(await service.setQuantity(id,qty)))}
 function remove(id){return run(async()=>{await service.remove(id);await reload()},'Item removed')}
 function toggle(product){
   if(!shopper({type:'save',productId:product.productId,name:product.productName})) return
   const id=product.productId,exists=saved.some(p=>p.productId===id)
   return run(async()=>{
     if(exists) {await service.unsave(id);setSaved(list=>list.filter(p=>p.productId!==id))}
     else {const p=await service.save(id);setSaved(list=>[...list,p])}
   },exists?'Removed from wishlist':'Saved to wishlist')
 }
 async function reorder(order){
   return run(async()=>{
    let count=0
    for(const item of order.items){
     try {setCart(await service.add(item.productId,item.quantity));count++}
     catch(e){throw new Error((count?count+' items added. ':'')+item.productName+' — '+e.message)}
    }
    navigate('/cart')
   })
 }
 function reset(){setCart(empty);sessionStorage.removeItem('dairyconnect.coupon')}
 return <Cart.Provider value={{cart,saved,count:cart.items.reduce((n,i)=>n+i.quantity,0),busy:busy||loading||checking,loading,error,wishError,add,update,remove,reload,toggle,reorder,reset}}>{children}</Cart.Provider>
}
