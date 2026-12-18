import {Link} from 'react-router-dom'
import {Brand} from './UI'
export default function Footer(){
 return <footer><div className="wrap"><div className="foot-grid"><div><Brand inverse/><p>Fresh from Farm to Your Doorstep</p></div>
 <div><h3>Shop</h3><Link to="/products">All products</Link><Link to="/subscriptions">Milk subscriptions</Link><Link to="/wishlist">Wishlist</Link></div>
 <div><h3>My account</h3><Link to="/dashboard">Dashboard</Link><Link to="/orders">Track orders</Link><Link to="/addresses">Addresses</Link></div>
 <div><h3>DairyConnect</h3><Link to="/about">About us</Link><Link to="/contact">Contact & help</Link><Link to="/contact#delivery">Delivery information</Link></div></div>
 <div className="foot-bottom">© {new Date().getFullYear()} DairyConnect</div></div></footer>
}
