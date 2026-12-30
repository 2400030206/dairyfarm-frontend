import {Link} from 'react-router-dom'
import {motion,AnimatePresence} from 'framer-motion'
import {Trash2,TicketPercent,ShoppingBag} from 'lucide-react'
import {useCart} from '../../context/CartContext'
import {money,exactMoney} from '../../utils/format'
import {useConfirm} from '../../components/ConfirmDialog'
import {Empty,PageTitle,Quantity,Photo,Retry} from '../../components/UI'
import SkeletonLoader from '../../components/SkeletonLoader'
import {useState} from 'react'
export function CartGuard({children}){
 const {cart,loading,error,reload}=useCart()
 if(loading&&!cart.items.length)return <SkeletonLoader/>
 if(error)return <Retry message={error} retry={reload}/>
 if(!cart.items.length)return <Empty title="Your cart is empty" detail="Find a farm favourite to get started."><Link to="/products" className="btn"><ShoppingBag/>Continue shopping</Link></Empty>
 return children
}
export function Summary({children,coupon,onCoupon,details=false,review,busy}){
 const {cart}=useCart()
 return <aside className="panel summary stack"><h2>Order summary</h2>
 {details&&(review?.items||cart.items).map(i=><div className="split" key={i.productId}><span>{i.productName} × {i.quantity}</span><b>{money(i.subtotal)}</b></div>)}
 <div className="split"><span>Subtotal</span><b>{money(review?Number(review.totalAmount)+Number(review.discount):cart.total)}</b></div><div className="split"><span>Delivery charges</span><span className="positive">No extra fee</span></div>
 {review?<>{review.discount>0&&<div className="split"><span>Discount · {coupon}</span><b>−{exactMoney(review.discount)}</b></div>}
 <div className="split summary-total"><b>Total</b><b>{exactMoney(review.totalAmount)}</b></div></>:<><label className="field"><span className="flex items-center gap-2"><TicketPercent size={17}/>Coupon code (optional)</span><input disabled={busy} placeholder="Enter your coupon" maxLength={40} value={coupon} onChange={e=>onCoupon(e.target.value.toUpperCase())}/></label>
 {coupon&&<small>We’ll check your coupon and show the discount on review.</small>}
 <div className="split summary-total"><b>{coupon?'Before discount':'Total'}</b><b>{money(cart.total)}</b></div></>}{children}</aside>
}
export function useCoupon(){
 const [coupon,setCode]=useState(()=>sessionStorage.getItem('dairyconnect.coupon')||'')
 function change(code){setCode(code);sessionStorage.setItem('dairyconnect.coupon',code)}
 return [coupon,change]
}
export default function CartPage(){
 const {cart,update,remove,busy,count}=useCart(),confirm=useConfirm()
 const [coupon,change]=useCoupon()
 return <><PageTitle title="Shopping cart"><Link className="text-link" to="/products">Continue shopping</Link></PageTitle>
 <CartGuard><div className="checkout-grid"><section className="panel"><h2>{count} {count===1?'item':'items'} in your cart</h2><AnimatePresence>{cart.items.map(item=><motion.div layout exit={{opacity:0,x:-10}} key={item.itemId} className="cart-line">
 <Link className="thumb" to={'/products/'+item.productId}><Photo product={item}/></Link><div><h3>{item.productName}</h3><small>{money(item.unitPrice)} each</small>{!item.inStock&&<p className="danger-text">Insufficient stock</p>}</div>
 <Quantity disabled={busy} value={item.quantity} onChange={q=>update(item.itemId,q)}/><b>{money(item.subtotal)}</b>
 <button className="icon" aria-label={'Remove '+item.productName} disabled={busy} onClick={async()=>{if(await confirm('Remove '+item.productName+'?','You can add this product again later.','Remove'))remove(item.itemId)}}><Trash2/></button>
 </motion.div>)}</AnimatePresence></section>
 <Summary coupon={coupon} onCoupon={change}>{cart.items.some(i=>!i.inStock)?<p className="danger-text">Reduce the quantity or remove unavailable items to continue.</p>:<Link className="btn" to="/checkout">Proceed to checkout</Link>}</Summary></div></CartGuard></>
}
