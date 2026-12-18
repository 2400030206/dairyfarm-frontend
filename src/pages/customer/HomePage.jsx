import {Link} from 'react-router-dom'
import {motion} from 'framer-motion'
import {ShoppingBag,CalendarDays,Leaf,LayoutGrid,Truck,PackageCheck,Sunrise,TicketPercent,Milk,Star,MapPin,ShoppingBasket} from 'lucide-react'
import {useRemote} from '../../hooks/useRemote'
import {categories,featured,ratings} from '../../services/productService'
import {sortCategories,photo} from '../../utils/format'
import {Grid} from '../../components/ProductCard'
import {Empty,Result} from '../../components/UI'
function Reveal({children,className=''}){return <motion.section className={className} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true,margin:'60px'}} transition={{duration:.42}}>{children}</motion.section>}
function CategoryList(){
 const list=useRemote(categories)
 return <section className="wrap category-block"><div className="split section-head"><h2>Shop by Category</h2><Link to="/products" className="text-link"><LayoutGrid/>View all products</Link></div>
 <Result query={list} count={4}>{data=>data.length?<div className="category-grid">{sortCategories(data).map(c=><Link to={'/products?category='+c.categoryId} key={c.categoryId}>
 <div className="category-photo"><img width="138" height="138" src={photo(c.categoryName)} alt=""/></div><span>{c.categoryName}</span></Link>)}</div>:<Empty title="No categories yet"/>}</Result></section>
}
function Features({why=false}){
 const list=why?[[Milk,'Freshness first','Only available batches that last through your selected delivery date can be ordered.'],[CalendarDays,'Your routine, your way','Choose delivery days, pause a plan or skip a morning when you’re away.'],[Truck,'Delivery you can follow','See your order move from the farm to your doorstep in My Orders.']]:[[ShoppingBasket,'Choose your dairy','Browse milk, curd, ghee and more.'],[MapPin,'Pick a date and time','Choose a saved address and a morning or evening slot.'],[PackageCheck,'Receive your order','Track your delivery and download your invoice.']]
 return <div className="feature-list">{list.map(([Icon,title,desc])=><article key={title}><i><Icon/></i><div><h3>{title}</h3><p>{desc}</p></div></article>)}</div>
}
export default function HomePage(){
 const picks=useRemote(async()=>{const page=await featured();return page.content.sort((a,b)=>a.productId-b.productId).slice(0,4)})
 const reviews=useRemote(async()=>{
  const results=await Promise.allSettled(picks.data.map(async p=>({
   ...await ratings(p.productId),productId:p.productId,name:p.productName
  })))
  return results.filter(r=>r.status==='fulfilled').map(r=>r.value)
 },[picks.data],!!picks.data?.length)
 const comments=reviews.data?.flatMap(r=>r.reviews.content.filter(c=>c.comment).map(c=>({...c,name:r.name}))).slice(0,3)
 return <>
 <section className="hero"><img className="hero-photo" fetchPriority="high" alt="DairyConnect milk, curd and butter on a farm table in morning light" src="/images/hero.webp"/>
 <div className="wrap hero-content"><motion.div initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.5}}>
 <div className="eyebrow"><Leaf size={17}/>Fresh from Farm to Your Doorstep</div>
 <h1>Freshness<br/><span>You Can <em>Taste<svg viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><path d="M2 12Q72 -7 198 7Q175 6 161 10Q81 4 2 16Z"/></svg></em></span></h1>
 <p>Farm-fresh milk and dairy products delivered straight to your doorstep.</p>
 <div className="actions"><Link to="/products" className="btn"><ShoppingBag/>Shop Now</Link><Link to="/subscriptions" className="btn outline"><CalendarDays/>Subscribe Now</Link></div></motion.div></div>
 <svg className="hero-wave" viewBox="0 0 1440 40" preserveAspectRatio="none" aria-hidden="true"><path fill="white" d="M0 11 Q280 48 618 22T1140 16T1440 8V42H0Z"/></svg></section>
 <CategoryList/>
 <Reveal className="wrap section picks"><div className="split section-head"><h2>Fresh picks</h2><Link className="text-link" to="/products">Browse the shop</Link></div><Result query={picks}>{items=>items.length?<Grid items={items} reviews={reviews.data}/>:<Empty title="Fresh stock is on the way" detail="There are no products available to order right now."/>}</Result></Reveal>
 <Reveal className="wrap promo"><div><div className="eyebrow"><Sunrise/>Milk subscriptions</div><h2>Make fresh milk a habit.</h2><p>From every morning to just the weekends, set up a delivery schedule that fits your day.</p><Link className="btn" to="/subscriptions"><CalendarDays/>Choose your plan</Link></div><img src="/images/milk.webp" loading="lazy" alt="Bottle and glass of fresh milk"/></Reveal>
 <Reveal className="wrap section"><h2>Why choose DairyConnect?</h2><Features why/></Reveal>
 <Reveal className="wrap coupon-note"><TicketPercent/><div><h3>Special offers</h3><p>Have a coupon? Enter your code at checkout. Eligible discounts appear on your confirmed order.</p></div><Link className="text-link" to="/cart">Go to cart</Link></Reveal>
 <Reveal className="wrap section"><h2>From farm to home</h2><Features/></Reveal>
 {!!comments?.length&&<Reveal className="wrap section"><h2>From our customers</h2><div className="feature-list">{comments.map(c=><article key={c.reviewId} className="panel"><div><span className="stars"><Star fill="currentColor"/>{c.rating} · {c.name}</span><p>“{c.comment}”</p><b>{c.fullName}</b></div></article>)}</div></Reveal>}
 </>
}
