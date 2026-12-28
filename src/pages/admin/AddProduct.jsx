import {Link,useNavigate} from 'react-router-dom'
import {useRemote,useAction} from '../../hooks/useRemote'
import {categories} from '../../services/productService'
import {saveProduct} from '../../services/adminService'
import {PageTitle,Result,Field,Submit} from '../../components/UI'
import {today} from '../../utils/format'

export function ProductForm({p={}}){
 const groups=useRemote(categories),{run,busy}=useAction(),navigate=useNavigate()
 function submit(e){
  e.preventDefault()
  const form=new FormData(e.currentTarget),data=Object.fromEntries(form)
  for(const name of ['price','stockQuantity','categoryId'])data[name]=Number(data[name])
  data.available=form.has('available')
  data.imageUrl=data.imageUrl.trim()||null
  data.expiryDate=data.expiryDate||null
  run(async()=>{await saveProduct(data,p.productId);navigate('/admin/products')},'Product saved')
 }
 return <div className="narrow"><PageTitle title={p.productId?'Edit product':'Add product'}/><Result query={groups}>{rows=>rows.length?<form className="panel form-grid" onSubmit={submit}>
 <Field name="productName" label="Product name" maxLength={150} defaultValue={p.productName} required/>
 <Field label="Category"><select name="categoryId" required defaultValue={p.category?.categoryId||''}><option disabled value="">Select category</option>{rows.map(c=><option value={c.categoryId} key={c.categoryId}>{c.categoryName}</option>)}</select></Field>
 <Field name="price" type="number" step=".01" min=".01" label="Price (₹)" defaultValue={p.price} required/>
 <Field name="unit" label="Unit" placeholder="litre, kg, pack…" maxLength={50} defaultValue={p.unit} required/>
 <Field name="stockQuantity" type="number" min="0" max="10000000" label="Stock quantity" defaultValue={p.stockQuantity??0} required/>
 <Field name="expiryDate" label="Expiry date for new units" type="date" min={today()} hint="Defaults to today for new units."/>
 <Field wide name="imageUrl" type="text" inputMode="url" pattern="https?://.+|/images/[a-z0-9\-]+\.webp" maxLength={1000} label="Product photo URL (optional)" placeholder="https:// or /images/cow-milk.webp" defaultValue={p.imageUrl||''}/>
 <Field wide label="Description"><textarea name="description" maxLength={2000} defaultValue={p.description}/></Field>
 <label className="check col-span-full"><input type="checkbox" name="available" defaultChecked={p.available??true}/>Available to order</label>
 <div className="actions col-span-full"><Submit busy={busy}>Save product</Submit><Link className="text-link" to="/admin/products">Cancel</Link></div>
 </form>:<Link to="/admin/categories" className="btn">Create a category first</Link>}</Result></div>
}
export default function AddProduct(){return <ProductForm/>}
