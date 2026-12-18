import {Component,useId} from 'react'
import {Link} from 'react-router-dom'
import {motion} from 'framer-motion'
import {AlertCircle,ChevronLeft,ChevronRight,Minus,Plus,RefreshCw} from 'lucide-react'
import {label,productImage,photo} from '../utils/format'
import LoadingSpinner from './LoadingSpinner'
import SkeletonLoader from './SkeletonLoader'
export function Brand({inverse=false}){
 return <Link to="/" className={'brand '+(inverse?'inverse':'')} aria-label="DairyConnect home"><img src="/favicon.svg" width="44" height="48" alt=""/><span>Dairy<span>Connect</span></span></Link>
}
export function Field({label:caption,error,children,hint,wide=false,className='',...props}){
 const id=useId()
 return <label className={'field '+(wide?'col-span-full ':'')+className}><span>{caption}</span>{children||<input aria-invalid={!!error} aria-describedby={error||hint?id:undefined} {...props}/>}
 {error?<small role="alert" id={id}>{error.message||error}</small>:hint&&<span className="hint" id={id}>{hint}</span>}</label>
}
export function Submit({busy,children,className='',...props}){
 return <motion.button type="submit" whileTap={{scale:.98}} className={'btn '+className} disabled={busy} {...props}>{busy?<LoadingSpinner/>:children}</motion.button>
}
export function Photo({product,alt,className='',...props}){
 return <img loading="lazy" className={'photo '+className} src={productImage(product)} alt={alt??product?.productName??''} onError={e=>{const fallback=photo(product?.category?.categoryName);if(!e.target.src.endsWith(fallback)) e.target.src=fallback}} {...props}/>
}
export function PageTitle({title,subtitle,children}){return <div className="split page-title"><div><h1>{title}</h1>{subtitle&&<p>{subtitle}</p>}</div>{children}</div>}
export function ErrorText({children}){return children?<div className="form-error" role="alert"><AlertCircle size={18}/>{children}</div>:null}
export function Retry({message,retry}){
 return <div className="empty" role="alert"><AlertCircle size={30}/><h3>{message}</h3>{retry&&<button type="button" className="btn outline" onClick={retry}><RefreshCw/>Try again</button>}</div>
}
export function Empty({title,detail,children}){
 return <div className="empty"><img width="100" height="96" alt="" src="/empty.svg"/><h3>{title}</h3>{detail&&<p>{detail}</p>}{children}</div>
}
export function Result({query,children,count=3}){
 if(query.loading&&!query.data) return <SkeletonLoader count={count}/>
 if(query.error) return <Retry message={query.error} retry={query.refresh}/>
 if(query.data==null) return null
 return children(query.data)
}
export function Status({value}){return <span className={'status '+value}>{label(value)}</span>}
export function Pagination({page,pages,onChange}) {
 if(pages<=1) return null
 return <nav aria-label="Pagination" className="pager"><button className="icon" aria-label="Previous page" disabled={page<=0} onClick={()=>onChange(page-1)}><ChevronLeft/></button>Page {page+1} of {pages}<button className="icon" aria-label="Next page" disabled={page>=pages-1} onClick={()=>onChange(page+1)}><ChevronRight/></button></nav>
}
export function Quantity({value,onChange,max=10000,disabled=false}){
 return <div className="qty"><button type="button" aria-label="Decrease quantity" disabled={disabled||value<=1} onClick={()=>onChange(value-1)}><Minus/></button><motion.span key={value} initial={{opacity:.6,y:2}} animate={{opacity:1,y:0}} aria-live="polite">{value}</motion.span><button type="button" aria-label="Increase quantity" disabled={disabled||value>=Math.min(max,10000)} onClick={()=>onChange(value+1)}><Plus/></button></div>
}
export class ErrorBoundary extends Component {
 state={failed:false}
 static getDerivedStateFromError(){return {failed:true}}
 render(){return this.state.failed ? this.props.fallback||<Retry message="This page could not load." retry={()=>window.location.reload()}/> : this.props.children}
}
