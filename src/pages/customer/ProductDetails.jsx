import {useState} from 'react'
import {Link,useLocation,useParams} from 'react-router-dom'
import {ZoomIn,Star,ShoppingBag,Truck,CalendarDays} from 'lucide-react'
import {useAction,useRemote} from '../../hooks/useRemote'
import {useCart} from '../../context/CartContext'
import {useAuth} from '../../context/AuthContext'
import {product,products,ratings,addReview,deleteReview,editReview} from '../../services/productService'
import {available,money,dateLabel} from '../../utils/format'
import {Result,Empty,Field,Photo,Quantity,Pagination,Submit} from '../../components/UI'
import {Grid,Favourite} from '../../components/ProductCard'
import {Dialog,useConfirm} from '../../components/ConfirmDialog'
export function Reviews({id,readOnly=false}){
 const [page,setPage]=useState(0),[edit,setEdit]=useState(null)
 const result=useRemote(()=>ratings(id,page),[id,page])
 const {user,admin}=useAuth(),{busy,run}=useAction()
 const confirm=useConfirm()
 const canReview=user&&!admin&&!readOnly
 function submit(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  data.rating=Number(data.rating)
  run(async()=>{
    if(edit.reviewId)await editReview(edit.reviewId,data)
    else {
     const created=await addReview({...data,productId:Number(id)})
     localStorage.setItem('dairyconnect.review.'+created.reviewId,String(user.profile?.userId||'mine'))
    }
    setEdit(null);setPage(0);result.refresh()
  },'Review saved')
 }
 return <section className="reviews"><div className="section-head split"><h2>Customer reviews</h2>{canReview&&<button className="btn outline small" onClick={()=>setEdit({})}>Write a review</button>}</div>
 <Result query={result}>{({reviews,averageRating})=><>{reviews.content.length?<><span className="stars"><Star fill="currentColor"/>{averageRating.toFixed(1)} out of 5 · {reviews.page.totalElements} ratings</span>
 {reviews.content.map(r=><article className="review" key={r.reviewId}><div className="split"><h3>{r.fullName}</h3><span className="stars"><Star fill="currentColor"/>{r.rating}</span></div><p>{r.comment}</p><small>{dateLabel(r.createdAt)}</small>
 {canReview&&<div className="actions mt-2"><button className="text-link" onClick={()=>setEdit(r)}>Edit my review</button><button className="text-link danger-text" onClick={async()=>{if(await confirm('Delete your review?','Only the author can delete this review.','Delete'))run(async()=>{await deleteReview(r.reviewId);setPage(0);result.refresh()},'Review deleted')}}>Delete my review</button></div>}</article>)}<Pagination page={page} pages={reviews.page.totalPages} onChange={setPage}/></>:<p>No reviews yet. Customers can review this product after delivery.</p>}</>}</Result>
 {edit&&<Dialog title={edit.reviewId?'Edit your review':'Review this product'} close={()=>setEdit(null)}><form className="stack" onSubmit={submit}><p>Only verified buyers can post. You can only edit your own review.</p><Field label="Rating"><select name="rating" defaultValue={edit.rating||5}>{[5,4,3,2,1].map(n=><option value={n} key={n}>{n} / 5</option>)}</select></Field><Field label="Comment"><textarea name="comment" defaultValue={edit.comment} maxLength={1200}/></Field><Submit busy={busy}>Save review</Submit></form></Dialog>}</section>
}
export default function ProductDetails(){
 const {id}=useParams(),[qty,setQty]=useState(1),[zoom,setZoom]=useState(false)
 const {state}=useLocation()
 const detail=useRemote(()=>product(id),[id])
 const related=useRemote(()=>products({categoryId:detail.data.category.categoryId}),[id,detail.data],!!detail.data)
 const {add,busy}=useCart()
 const others=related.data?.filter(p=>String(p.productId)!==id).slice(0,4)
 return <><Link className="text-link mb-6" to={{pathname:'/products',search:state?.catalog||''}}>{state?.catalog?'Back to results':'All products'}</Link>
 <Result query={detail}>{p=><><div className="details-grid"><div className="detail-photo"><button type="button" aria-label="Enlarge product photo" onClick={()=>setZoom(true)}><Photo product={p}/><ZoomIn/></button><Favourite product={p}/></div>
 <div className="detail-info"><div className="eyebrow">{p.category.categoryName}</div><h1>{p.productName}</h1><div className="price">{money(p.price)} <small>/ 1 {p.unit}</small></div>
 {p.description&&p.description!=='Sample product'&&<p>{p.description}</p>}
 <p className={available(p)?'positive':'danger-text'}>{available(p)?'In stock · '+p.stockQuantity+' available':'Out of Stock'}</p>
 <div className="actions"><Quantity disabled={!available(p)||busy} value={qty} max={p.stockQuantity} onChange={setQty}/><button disabled={busy||!available(p)} className="btn outline" onClick={()=>add(p,qty)}><ShoppingBag/>Add to Cart</button></div>
 <button className="btn" disabled={!available(p)||busy} onClick={()=>add(p,qty,true)}>Buy Now</button>
 <small>Buy Now adds this item to your current cart and opens checkout.</small>
 {p.category.categoryName.toLowerCase()==='milk'&&<Link to={'/subscriptions?product='+id} className="text-link"><CalendarDays/>Schedule regular deliveries</Link>}<div className="flex gap-2 items-center"><Truck/>Morning and evening delivery slots</div></div></div>
 {zoom&&<Dialog title={p.productName} wide close={()=>setZoom(false)}><Photo product={p} className="zoomed"/></Dialog>}
 <Reviews id={id}/>{!!others?.length&&<section className="section"><h2>You may also like</h2><Grid items={others}/></section>}</>}</Result></>
}
