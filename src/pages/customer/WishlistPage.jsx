import {Link} from 'react-router-dom'
import {useCart} from '../../context/CartContext'
import {PageTitle,Retry,Empty} from '../../components/UI'
import SkeletonLoader from '../../components/SkeletonLoader'
import {Grid} from '../../components/ProductCard'
export default function WishlistPage(){
 const {saved,wishError,reload,loading}=useCart()
 return <><PageTitle title="My wishlist"/>{loading?<SkeletonLoader/>:wishError?<Retry message={wishError} retry={reload}/>:saved.length?<Grid items={saved}/>:<Empty title="Your wishlist is empty" detail="Tap the heart on any product to save it here."><Link className="btn" to="/products">Explore products</Link></Empty>}</>
}
