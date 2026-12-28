import {Link} from 'react-router-dom'
import {Mail,Phone,CalendarDays,Truck,Milk} from 'lucide-react'
const email=import.meta.env.VITE_SUPPORT_EMAIL
const phone=import.meta.env.VITE_SUPPORT_PHONE
export default function InfoPage({contact=false}){
 return <div className="narrow prose"><div className="eyebrow"><Milk/>DairyConnect</div><h1>{contact?'Contact & help':'Fresh from Farm to Your Doorstep'}</h1>
 {contact?<><p>Find help with your delivery, milk plan or payment.</p>
 <div className="actions">{email&&<a className="btn" href={'mailto:'+email}><Mail/>{email}</a>}{phone&&<a className="btn outline" href={'tel:'+phone}><Phone/>{phone}</a>}</div>
 {!email&&!phone&&<p className="notice">Direct support details haven’t been published yet. If your order is out for delivery, check tracking for your assigned driver’s phone number.</p>}
 <h2 id="delivery">Delivery information</h2><p>Morning deliveries run from 6 to 8 AM and evening deliveries from 5 to 7 PM, India time. You can cancel before packing except while a payment is under review.</p><Link className="text-link" to="/orders"><Truck/>Find an order</Link>
 <h2>Change a delivery day</h2><p>Open your milk plan to skip an upcoming date or pause future deliveries. Cancel any existing order separately.</p><Link className="text-link" to="/subscriptions"><CalendarDays/>Manage subscriptions</Link>
 <h2>Payment questions</h2><p>Check your payment history before retrying an interrupted payment. If a paid order is cancelled, you can follow its refund status there.</p><Link className="text-link" to="/payments">Payment history</Link></>:<>
 <p>DairyConnect brings the dairy counter to your home. Pick up the essentials for a recipe or plan your family’s milk deliveries for the week.</p><img className="rounded-3xl" src="/images/hero.webp" alt="Fresh milk and dairy at the farm"/><h2>Freshness by the batch</h2><p>The farm records manufacturing and expiry dates as stock arrives. At checkout, we check which batches are available through your delivery date and use the earliest valid expiry first.</p><h2>A routine that fits</h2><p>Schedule milk daily, every other day, weekly or on selected weekdays. You can pause, skip and renew your plan from your account.</p><div className="actions"><Link className="btn" to="/products">Shop dairy</Link><Link className="btn outline" to="/contact">Contact & help</Link></div></>}</div>
}
