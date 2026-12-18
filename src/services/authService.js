import api from './api'
export const login = credentials => api.post('/auth/login',credentials)
export const requestPasswordReset = email => api.post('/auth/forgot-password', { email })
export const verifyResetLink = token => api.post('/auth/verify-reset-link', { token })
export const resetPassword = details => api.post('/auth/reset-password', details)
export const registerCustomer = details => api.post('/auth/register',details)
export const verifySession = role => api.get(role==='ROLE_ADMIN'?'/admin/dashboard':'/users/profile')
