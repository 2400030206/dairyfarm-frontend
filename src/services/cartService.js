import api from './api'
export const cart = () => api.get('/cart')
export const add = (productId,quantity) => api.post('/cart/add',{productId,quantity})
export const setQuantity = (itemId,quantity) => api.put('/cart/'+itemId,{quantity})
export const remove = itemId => api.delete('/cart/'+itemId)
export const clear = () => api.delete('/cart/clear')
export const wishlist = () => api.get('/wishlist')
export const save = id => api.post('/wishlist/'+id)
export const unsave = id => api.delete('/wishlist/'+id)
