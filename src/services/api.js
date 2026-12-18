import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const api = axios.create({baseURL: (API_BASE_URL || '').replace(/\/$/, '') + '/api', timeout: 18000})
let activeToken = null
export function useBearer(token) { activeToken = token }

api.interceptors.request.use(config => {
 if (activeToken && !config.url.startsWith('/auth/')) config.headers.Authorization = 'Bearer ' + activeToken
 return config
})
const errors = {400:'Check your details and try again.',401:'Please sign in again.',403:'You don’t have permission for that action.',404:'This item could not be found.',409:'This record has changed. Refresh and try again.',500:'Server error. Please try again shortly.',503:'Service unavailable. Please try again later.'}
api.interceptors.response.use(response => response.data, error => {
 const status = error.response?.status
 const login = error.config?.url === '/auth/login'
 if (status===401 && activeToken && error.config?.headers?.Authorization === 'Bearer '+activeToken && !error.config.url.includes('/payments/verify')) {
   window.dispatchEvent(new Event('dairy:expired'))
 }
 const message = login && status===401 ? 'The email or password is incorrect.' : error.response?.data?.message || errors[status] || (status ? 'Unable to complete the request.' : 'Can’t reach DairyConnect. Check your connection and try again.')
 return Promise.reject(Object.assign(new Error(message),{status}))
})

// Filtering and reporting across pages use this only when no server-side sort or filter exists.
export async function collect(path, params={}) {
 const rows = []
 let page = 0
 while (true) {
  const result = await api.get(path,{params:{...params,page,size:100}})
  if (Array.isArray(result)) return result
  rows.push(...result.content)
  page++
  if (!result.content.length || page >= result.page.totalPages) return rows
 }
}
export default api
