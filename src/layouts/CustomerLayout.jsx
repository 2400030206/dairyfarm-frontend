import {Outlet,useLocation} from 'react-router-dom'
import {motion} from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import {Suspense} from 'react'
import SkeletonLoader from '../components/SkeletonLoader'
export default function CustomerLayout(){
 const {pathname}=useLocation()
 return <div className="site"><a href="#main" className="skip-link">Skip to content</a><Navbar/><motion.main id="main" key={pathname} className={pathname==='/'?'home':'wrap inner'} initial={{opacity:.75}} animate={{opacity:1}} transition={{duration:.24}}><Suspense fallback={<SkeletonLoader/>}><Outlet/></Suspense></motion.main><Footer/></div>
}
