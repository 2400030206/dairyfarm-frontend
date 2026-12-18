import api,{collect} from './api'
export const plans = admin => collect(admin?'/admin/subscriptions':'/subscriptions/my-subscriptions')
export const subscribe = details => api.post('/subscriptions',details)
export const manage = (id,action,body,admin=false) => api.patch((admin?'/admin':'')+'/subscriptions/'+id+'/'+action,body)
