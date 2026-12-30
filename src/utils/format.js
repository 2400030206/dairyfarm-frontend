const inr = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:0,maximumFractionDigits:2})
export const money = value => value==null ? '—' : inr.format(value)
const exactInr = new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:2})
export const exactMoney = value => exactInr.format(value)
export const label = value => value==='RAZORPAY_LINK'?'Online Payment via Razorpay.me':value==='UPI'||value==='COD'?value:(value||'').toLowerCase().replaceAll('_',' ').replace(/(^| )\w/g, c=>c.toUpperCase())
export const available = p => p?.available && p.stockQuantity > 0
export const slotLabel = slot => slot==='MORNING'?'Morning · 6–8 AM':'Evening · 5–7 PM'
export const dateLabel = (date,time=false) => date ? new Date(date).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',year:'numeric',...(time?{hour:'numeric',minute:'2-digit'}:{})}) : '—'
export const today = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(new Date())
// Store time is independent of the browser's local timezone.
export function slotAvailable(date, slot, now = Date.now()) {
 const start = slot === 'MORNING' ? '06:00' : '17:00'
 return !!date && Date.parse(date+'T'+start+':00+05:30') > now
}
export function firstDelivery(now = Date.now()) {
 const date = new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Kolkata'}).format(now)
 if(slotAvailable(date,'MORNING',now)) return {date,slot:'MORNING'}
 if(slotAvailable(date,'EVENING',now)) return {date,slot:'EVENING'}
 return {date:offsetDate(date,1),slot:'MORNING'}
}
export function offsetDate(day, amount) {
 const d=new Date(day+'T00:00:00Z')
 d.setUTCDate(d.getUTCDate()+amount)
 return d.toISOString().slice(0,10)
}
export const days = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY']
export function countDates(start,end,frequency,chosen=[]){
 if(!start||!end||start>end) return 0
 const length=1+Math.round((Date.parse(end)-Date.parse(start))/86400000)
 if (frequency!=='CUSTOM') return Math.ceil(length / ({DAILY:1,ALTERNATE_DAY:2,WEEKLY:7}[frequency]||1))
 const first = new Date(start).getUTCDay()
 let total = Math.floor(length/7)*chosen.length
 for(let i=0;i<length%7;i++) if(chosen.includes(days[(first+i)%7])) total++
 return total
}
export const orderSteps=['PLACED','CONFIRMED','PACKED','OUT_FOR_DELIVERY','DELIVERED']
export const cancellable = status => ['PENDING_PAYMENT','PLACED','CONFIRMED'].includes(status)
export const categoryOrder=['Milk','Curd','Ghee','Paneer','Butter','Cheese','Buttermilk','Yogurt']
export function sortCategories(items){
 const rank=item=>categoryOrder.indexOf(item.categoryName)+1||Infinity
 return [...items].sort((a,b)=>rank(a)-rank(b)||a.categoryName.localeCompare(b.categoryName))
}
export const photo = name => {
 const key=String(name).toLowerCase().trim().replaceAll(' ','-')
 const keys=['cow-milk','buffalo-milk','organic-a2-milk','toned-milk',...categoryOrder.map(a=>a.toLowerCase())]
 return '/images/'+ (keys.includes(key)?key:'dairy') +'.webp'
}
export const productImage = p => {
 if(/^(?:https?:\/\/|\/images\/[a-z0-9-]+\.webp$)/i.test(p?.imageUrl||'')) return p.imageUrl
 const path=photo(p?.productName)
 return path.includes('/dairy.') && p?.category ? photo(p.category.categoryName) : path
}
export const addressText = a=>[a.houseNumber,a.street,a.landmark,a.city,a.state,a.pincode].filter(Boolean).join(', ')
export const pageSize=12
