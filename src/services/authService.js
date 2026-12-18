import api from './api'
export const login = credentials => api.post('/auth/login',credentials)
export const createRecoveryKey = currentPassword => api.post('/users/recovery-key', { currentPassword })
export const resetPassword = details => api.post('/auth/reset-password', details)
export const registerCustomer = details => api.post('/auth/register',details)
export const verifySession = role => api.get(role==='ROLE_ADMIN'?'/admin/dashboard':'/users/profile')
