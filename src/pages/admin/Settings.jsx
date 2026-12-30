import {Link,useNavigate} from 'react-router-dom'
import {useAuth} from '../../context/AuthContext'
import {onlineEnabled} from '../../services/paymentService'
import {PageTitle} from '../../components/UI'
export default function Settings(){
 const {logout}=useAuth(),navigate=useNavigate()
 return <><PageTitle title="Settings"/><section className="panel stack"><h2>Administrator</h2><p>Admin credentials and billing configuration are managed on the server.</p>
 <h3>Store settings</h3><p>Indian rupees · Asia/Kolkata</p><p>Cash on delivery and Razorpay.me enabled. Integrated checkout is hidden for new orders. Existing SDK orders are {onlineEnabled?'enabled.':'disabled.'}</p>
 <Link className="text-link" to="/admin/payments">Review Razorpay.me payments</Link>
 <div className="actions"><Link className="btn outline" to="/admin/notifications">Inventory alerts</Link><button className="btn" onClick={()=>{logout();navigate('/login')}}>Sign out</button></div></section>
 </>
}
