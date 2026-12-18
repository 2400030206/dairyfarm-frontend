import {useState,useEffect} from 'react'
import {Search} from 'lucide-react'
import {Pagination,Empty} from './UI'
export function Table({headers,rows,render,id='id',empty='No records yet',size=12}){
 const [page,set]=useState(0)
 const pages=Math.ceil(rows.length/size),visible=Math.min(Math.max(0,pages-1),page)
 useEffect(()=>set(0),[rows.length])
 if(!rows.length)return <Empty title={empty}/>
 return <div className="table-frame"><div className="table-scroll" tabIndex={0} role="region" aria-label={headers.join(', ')}><table><thead><tr>{headers.map(h=><th key={h} scope="col">{h}</th>)}</tr></thead><tbody>
 {rows.slice(visible*size,(visible+1)*size).map((r,index)=><tr key={r[id]??index}>{render(r).map((v,i)=><td key={headers[i]}>{v??'—'}</td>)}</tr>)}</tbody></table></div><Pagination page={visible} pages={pages} onChange={set}/></div>
}
export function SearchBar({value,onChange,placeholder='Search'}){
 return <label className="search-box"><Search/><input type="search" value={value} placeholder={placeholder} aria-label={placeholder} onChange={e=>onChange(e.target.value)}/></label>
}
export function ProductSelect({products,value,onChange,allowAll=false}){
 return <select aria-label="Select product" value={value} onChange={e=>onChange(e.target.value)}>{allowAll&&<option value="">All products</option>}{products.map(p=><option key={p.productId} value={p.productId}>{p.productName}</option>)}</select>
}
export function CellProduct({p}){return <div className="cell-label"><span>{p.productName}<small>Product #{p.productId}</small></span></div>}
