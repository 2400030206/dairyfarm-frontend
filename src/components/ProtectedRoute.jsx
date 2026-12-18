import {Navigate,Outlet,useLocation} from 'react-router-dom'
import {useAuth} from '../context/AuthContext'
import {Retry} from './UI'
import LoadingSpinner from './LoadingSpinner'
export default function ProtectedRoute({adminOnly=false}){
 const {user,admin,home,checking,offline}=useAuth()
 const location=useLocation()
 if(checking) return <div className="centered"><LoadingSpinner/></div>
 if(offline) return <Retry message="Unable to verify your session. Check your connection." retry={()=>window.location.reload()}/>
 if(!user) return <Navigate to="/login" replace state={{from:location.pathname+location.search}}/>
 if(adminOnly!==admin) return <Navigate to={home} replace/>
 return <Outlet/>
}
