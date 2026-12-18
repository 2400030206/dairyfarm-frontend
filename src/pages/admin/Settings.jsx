import {Link,useNavigate} from 'react-router-dom'
import {useAuth} from '../../context/AuthContext'
import {onlineEnabled} from '../../services/paymentService'
import {PageTitle} from '../../components/UI'
import RecoveryKeyPanel from '../../components/RecoveryKeyPanel'
export default function Settings(){
 const {logout}=useAuth(),navigate=useNavigate()
 return <><PageTitle title="Settings"/><section className="panel stack"><h2>Administrator</h2><p>Admin credentials and billing configuration are managed on the server.</p>
 <h3>Store settings</h3><p>Indian rupees · Asia/Kolkata</p><p>Cash on delivery enabled. Razorpay Checkout is {onlineEnabled?'enabled in the storefront.':'disabled in the storefront.'}</p>
 <div className="actions"><Link className="btn outline" to="/admin/notifications">Inventory alerts</Link><button className="btn" onClick={()=>{logout();navigate('/login')}}>Sign out</button></div></section>
 <RecoveryKeyPanel/></>
}
