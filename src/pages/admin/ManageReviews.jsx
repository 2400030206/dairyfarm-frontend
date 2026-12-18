import {useState} from 'react'
import {useRemote} from '../../hooks/useRemote'
import {products} from '../../services/productService'
import {Reviews} from '../customer/ProductDetails'
import {PageTitle,Empty,Result} from '../../components/UI'
import {ProductSelect} from '../../components/AdminUI'
export default function ManageReviews(){
 const list=useRemote(()=>products()),[product,set]=useState('')
 return <><PageTitle title="Reviews" subtitle="Read customer feedback for each product."/>
 <Result query={list}>{rows=>rows.length?<div className="panel"><ProductSelect products={rows} value={product||rows[0].productId} onChange={set}/><Reviews readOnly id={product||rows[0].productId} key={product}/></div>:<Empty title="No products yet"/>}</Result></>
}
