import api from './api'
export const preview = body => api.post('/orders/preview',body)
export const place = body => api.post('/orders/place',body)
export const getOrder = id => api.get('/orders/'+id)
export const history = (page=0,size=10) => api.get('/orders/my-orders',{params:{page,size}})
export const tracking = id => api.get('/orders/'+id+'/track')
export const cancel = id => api.patch('/orders/'+id+'/cancel')
export async function invoice(order) {
 const pdf=await api.get('/orders/'+order.orderId+'/invoice',{responseType:'blob'})
 const url=URL.createObjectURL(pdf)
 const a=document.createElement('a')
 a.href=url
 a.download='Invoice-'+order.orderNumber+'.pdf'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(url),60000)
}
