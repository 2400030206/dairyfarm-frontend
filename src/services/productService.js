import api,{collect} from './api'
export const categories = () => api.get('/categories')
export const products = params => collect('/products/search',params)
export const featured = () => api.get('/products/available',{params:{size:8}})
export const product = id => api.get('/products/'+id)
export const ratings = (id,page=0) => api.get('/reviews/product/'+id,{params:{page,size:8}})
export const addReview = fields => api.post('/reviews',fields)
export const editReview = (id, fields) => api.put('/reviews/'+id,fields)
export const deleteReview = id => api.delete('/reviews/'+id)
