import {createContext,useContext,useEffect,useState,useCallback} from 'react'
import toast from 'react-hot-toast'
import {login,verifySession} from '../services/authService'
import {useBearer} from '../services/api'

const Auth=createContext(null)
export const useAuth=()=>useContext(Auth)
const key='dairyconnect.session'
function read(){
 try{return JSON.parse(sessionStorage.getItem(key)||localStorage.getItem(key))}catch{return null}
}
function expiry(token){
 try{return JSON.parse(atob(token.split('.')[1].replaceAll('-','+').replaceAll('_','/'))).exp*1000||0}catch{return 0}
}
function clear(){
 sessionStorage.removeItem(key)
 localStorage.removeItem(key)
 sessionStorage.removeItem('dairyconnect.coupon')
 useBearer(null)
}
export function AuthProvider({children}){
 const [user,setUser]=useState(null)
 const [checking,setChecking]=useState(Boolean(read()))
 const [offline,setOffline]=useState(false)
 const logout=useCallback(()=>{clear();setUser(null);setChecking(false);setOffline(false)},[])
 const expired=useCallback(()=>{logout();toast.error('Your session expired. Please sign in again.',{id:'expired'})},[logout])
 useEffect(()=>{
  window.addEventListener('dairy:expired',expired)
  function sync(e){if(e.key===key&&!e.newValue&&!sessionStorage.getItem(key)){useBearer(null);setUser(null)}}
  window.addEventListener('storage',sync)
  return ()=>{window.removeEventListener('dairy:expired',expired);window.removeEventListener('storage',sync)}
 },[expired])
 useEffect(()=>{
   const saved=read()
   if(!saved) return
   if(expiry(saved.token)<=Date.now()||!['ROLE_ADMIN','ROLE_USER'].includes(saved.role)){logout();return}
   useBearer(saved.token)
   verifySession(saved.role).then(data=>{
    if(read()?.token===saved.token) setUser({role:saved.role,until:expiry(saved.token),profile:saved.role==='ROLE_USER'?data:null})
   }).catch(e=>{if(e.status===401||e.status===403) logout();else {useBearer(null);setOffline(true)}}).finally(()=>setChecking(false))
 },[logout])
 useEffect(()=>{
  if(!user) return
  const timer=setTimeout(expired,Math.max(0,user.until-Date.now()))
  return ()=>clearTimeout(timer)
 },[user,expired])
 async function signIn({email,password,remember},onCustomerLogin){
  const {token,role,userId} = await login({email:email.trim(),password})
  if(!token||!['ROLE_USER','ROLE_ADMIN'].includes(role)) throw new Error('Unexpected sign-in response.')
  clear()
  ;(remember ? localStorage:sessionStorage).setItem(key,JSON.stringify({token,role}))
  useBearer(token)
  // Complete the requested action before CartProvider reads the new session's cart.
  if(role==='ROLE_USER'&&onCustomerLogin) await onCustomerLogin()
  if(read()?.token!==token) throw new Error('Your session changed. Please sign in again.')
  setUser({role,until:expiry(token),profile:{userId}})
  setOffline(false)
  return role
 }
 const admin=user?.role==='ROLE_ADMIN'
 return <Auth.Provider value={{user,admin,checking,offline,signIn,logout,home:admin?'/admin/dashboard':'/dashboard'}}>{children}</Auth.Provider>
}
