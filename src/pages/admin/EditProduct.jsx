import {useParams} from 'react-router-dom'
import {useRemote} from '../../hooks/useRemote'
import {Result} from '../../components/UI'
import {product} from '../../services/productService'
import {ProductForm} from './AddProduct'
export default function EditProduct(){
 const {id}=useParams(),item=useRemote(()=>product(id),[id])
 return <Result query={item}>{p=><ProductForm key={id} p={p}/>}</Result>
}
