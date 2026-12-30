import {today,offsetDate,label,available} from './format.js'
const dayKey = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'})
export function reportData(orders,payments,products,asOf=today()){
 const days={},months={},states={},categories={},sales={}
 for(let i=6;i>=0;i--) days[offsetDate(asOf,-i)]=0
 const anchor=new Date(asOf+'T00:00:00Z')
 for(let i=5;i>=0;i--)months[new Date(Date.UTC(anchor.getUTCFullYear(),anchor.getUTCMonth()-i,1)).toISOString().slice(0,7)]=0
 const byProduct=new Map(products.map(p=>[p.productId,p]))
 for(const tx of payments){
  if(!['PAID','SUCCESS'].includes(tx.status)||!tx.paidAt)continue
  const key=dayKey.format(new Date(tx.paidAt))
  if(key>asOf)continue
  if(Object.hasOwn(days,key))days[key]+=tx.amount
  if(Object.hasOwn(months,key.slice(0,7)))months[key.slice(0,7)]+=tx.amount
 }
 for(const order of orders){
  const status=label(order.orderStatus)
  states[status]=(states[status]||0)+1
  if(!['PAID','SUCCESS'].includes(order.paymentStatus)||order.orderStatus==='CANCELLED')continue
  for(const line of order.items){
   const name=byProduct.get(line.productId)?.category.categoryName||'Other'
   categories[name]=(Number.isFinite(categories[name])?categories[name]:0)+line.subtotal
   sales[line.productName]=(Number.isFinite(sales[line.productName])?sales[line.productName]:0)+line.quantity
  }
 }
 const pairs=obj=>Object.entries(obj).map(([name,value])=>({name,value:Math.round(value*100)/100}))
 return {daily:pairs(days).map(d=>({...d,name:new Date(d.name).toLocaleString('en-IN',{day:'numeric',month:'short',timeZone:'UTC'})})),monthly:pairs(months).map(d=>({...d,name:new Date(d.name+'-01').toLocaleString('en-IN',{month:'short',timeZone:'UTC'})})),categories:pairs(categories),states:pairs(states),top:pairs(sales).sort((a,b)=>b.value-a.value).slice(0,6),inStock:products.filter(available).length,out:products.filter(p=>p.stockQuantity===0).length,pending:orders.filter(o=>['PENDING_PAYMENT','PLACED'].includes(o.orderStatus)).length}
}
