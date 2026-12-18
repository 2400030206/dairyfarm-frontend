import {lazy,Suspense,useEffect} from 'react'
import {Routes,Route,Navigate,Link,useLocation} from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import CustomerLayout from './layouts/CustomerLayout'
import {Empty,ErrorBoundary} from './components/UI'
import LoadingSpinner from './components/LoadingSpinner'
const AdminLayout=lazy(()=>import('./layouts/AdminLayout'))
const AuthLayout=lazy(()=>import('./layouts/AuthLayout'))
const HomePage=lazy(()=>import('./pages/customer/HomePage'))
const ProductsPage=lazy(()=>import('./pages/customer/ProductsPage'))
const ProductDetails=lazy(()=>import('./pages/customer/ProductDetails'))
const CartPage=lazy(()=>import('./pages/customer/CartPage'))
const CheckoutPage=lazy(()=>import('./pages/customer/CheckoutPage'))
const PaymentPage=lazy(()=>import('./pages/customer/PaymentPage'))
const OrderSuccess=lazy(()=>import('./pages/customer/OrderSuccess'))
const OrderTracking=lazy(()=>import('./pages/customer/OrderTracking'))
const OrderHistory=lazy(()=>import('./pages/customer/OrderHistory'))
const SubscriptionPage=lazy(()=>import('./pages/customer/SubscriptionPage'))
const WishlistPage=lazy(()=>import('./pages/customer/WishlistPage'))
const ProfilePage=lazy(()=>import('./pages/customer/ProfilePage'))
const Dashboard=lazy(()=>import('./pages/customer/Dashboard'))
const InfoPage=lazy(()=>import('./pages/customer/InfoPage'))
const Notifications=lazy(()=>import('./pages/customer/Notifications'))
const Addresses=lazy(()=>import('./pages/customer/Addresses'))
const PaymentHistory=lazy(()=>import('./pages/customer/PaymentHistory'))
const AdminDashboard=lazy(()=>import('./pages/admin/AdminDashboard'))
const ManageProducts=lazy(()=>import('./pages/admin/ManageProducts'))
const AddProduct=lazy(()=>import('./pages/admin/AddProduct'))
const EditProduct=lazy(()=>import('./pages/admin/EditProduct'))
const ManageInventory=lazy(()=>import('./pages/admin/ManageInventory'))
const ManageCategories=lazy(()=>import('./pages/admin/ManageCategories'))
const ManageBatches=lazy(()=>import('./pages/admin/ManageBatches'))
const ManageOrders=lazy(()=>import('./pages/admin/ManageOrders'))
const ManageCustomers=lazy(()=>import('./pages/admin/ManageCustomers'))
const ManagePayments=lazy(()=>import('./pages/admin/ManagePayments'))
const ManageDeliveries=lazy(()=>import('./pages/admin/ManageDeliveries'))
const ManageSubscriptions=lazy(()=>import('./pages/admin/ManageSubscriptions'))
const ManageCoupons=lazy(()=>import('./pages/admin/ManageCoupons'))
const ManageReviews=lazy(()=>import('./pages/admin/ManageReviews'))
const Production=lazy(()=>import('./pages/admin/Production'))
const SalesReports=lazy(()=>import('./pages/admin/SalesReports'))
const Settings=lazy(()=>import('./pages/admin/Settings'))
const LoginPage=lazy(()=>import('./pages/auth/LoginPage'))
const ForgotPasswordPage=lazy(()=>import('./pages/auth/ForgotPasswordPage'))
const RegisterPage=lazy(()=>import('./pages/auth/RegisterPage'))
export default function App(){
 const {pathname}=useLocation()
 useEffect(()=>{window.scrollTo(0,0);document.title=pathname==='/'?'DairyConnect | Fresh from Farm to Your Doorstep':pathname.split('/').filter(x=>x&&!/^\d+$/.test(x)).at(-1)?.replaceAll('-',' ').replace(/\b\w/g,c=>c.toUpperCase())+' | DairyConnect'},[pathname])
 return <ErrorBoundary key={pathname.split('/')[1]||'home'}><Suspense fallback={<div className="centered"><LoadingSpinner/></div>}><Routes>
 <Route element={<AuthLayout/>}>
  <Route path="/login" element={<LoginPage/>}/>
  <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
  <Route path="/reset-password" element={<Navigate replace to="/forgot-password"/>}/>
  <Route path="/register" element={<RegisterPage/>}/>
 </Route>
 <Route element={<CustomerLayout/>}>
 <Route index element={<HomePage/>}/>
 <Route path="products" element={<ProductsPage/>}/>
 <Route path="products/:id" element={<ProductDetails/>}/>
 <Route path="about" element={<InfoPage/>}/><Route path="contact" element={<InfoPage contact/>}/>
 <Route path="subscriptions" element={<SubscriptionPage/>}/>
 <Route element={<ProtectedRoute/>}>
 <Route path="dashboard" element={<Dashboard/>}/>
<Route path="profile" element={<ProfilePage/>}/>
<Route path="cart" element={<CartPage/>}/>
<Route path="checkout" element={<CheckoutPage/>}/>
<Route path="payment/:id" element={<PaymentPage/>}/>
<Route path="orders/:id/confirmation" element={<OrderSuccess/>}/>
<Route path="orders/:id" element={<OrderTracking/>}/>
<Route path="orders" element={<OrderHistory/>}/>
<Route path="wishlist" element={<WishlistPage/>}/>
<Route path="notifications" element={<Notifications/>}/>
<Route path="addresses" element={<Addresses/>}/>
<Route path="payments" element={<PaymentHistory/>}/>
 </Route>
 <Route path="*" element={<Empty title="We couldn’t find that page"><Link className="btn" to="/">Return home</Link></Empty>}/>
 </Route>
 <Route element={<AdminRoute/>}><Route path="/admin" element={<AdminLayout/>}>
 <Route index element={<Navigate to="dashboard" replace/>}/>
 <Route path="dashboard" element={<AdminDashboard/>}/>
<Route path="products" element={<ManageProducts/>}/>
<Route path="products/new" element={<AddProduct/>}/>
<Route path="products/:id/edit" element={<EditProduct/>}/>
<Route path="categories" element={<ManageCategories/>}/>
<Route path="inventory" element={<ManageInventory/>}/>
<Route path="batches" element={<ManageBatches/>}/>
<Route path="orders" element={<ManageOrders/>}/>
<Route path="customers" element={<ManageCustomers/>}/>
<Route path="payments" element={<ManagePayments/>}/>
<Route path="deliveries" element={<ManageDeliveries/>}/>
<Route path="subscriptions" element={<ManageSubscriptions/>}/>
<Route path="coupons" element={<ManageCoupons/>}/>
<Route path="reviews" element={<ManageReviews/>}/>
<Route path="notifications" element={<Notifications/>}/>
<Route path="production" element={<Production/>}/>
<Route path="reports" element={<SalesReports/>}/>
<Route path="settings" element={<Settings/>}/>
 </Route></Route></Routes></Suspense></ErrorBoundary>
}
