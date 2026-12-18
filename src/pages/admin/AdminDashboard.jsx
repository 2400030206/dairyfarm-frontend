import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {animate,useReducedMotion} from 'framer-motion'
import {ResponsiveContainer,BarChart,Bar,LineChart,Line,PieChart,Pie,Tooltip,XAxis,YAxis,CartesianGrid,Legend} from 'recharts'
import {ChartNoAxesCombined,TriangleAlert} from 'lucide-react'
import {useRemote} from '../../hooks/useRemote'
import {PageTitle,Result} from '../../components/UI'
import * as admin from '../../services/adminService'
import {products} from '../../services/productService'
import {money,today,offsetDate} from '../../utils/format'
import {reportData} from '../../utils/reports'
import {Transactions} from './ManagePayments'
export function Metric({title,value,currency=false}){
 const [current,set]=useState(0),reduced=useReducedMotion()
 useEffect(()=>{
  if(value==null||reduced)return
  const animation=animate(0,value,{duration:.5,onUpdate:set})
  return ()=>animation.stop()
 },[value,reduced])
 const n=reduced?value:current
 return <div className="panel metric"><small>{title}</small><h2>{value==null?'—':currency?money(Math.round(n*100)/100):Math.round(n).toLocaleString('en-IN')}</h2></div>
}
const palette=['#176438','#91c777','#e4a63b','#4f809b','#9b6ea3','#ab6a47','#74afa5','#d09584']
function Chart({title,data,kind,amount=false,caption}){
 const reduced=useReducedMotion()
 const isPie=kind==='pie'
 const Component=kind==='line'?LineChart:BarChart
 const hasData=data.some(d=>d.value>0)
 return <article className="panel chart"><h3>{title}</h3>{caption&&<small>{caption}</small>}
 {!hasData?<div className="chart-empty"><ChartNoAxesCombined/>No data for this period</div>:
 <div className="chart-body"><ResponsiveContainer width="100%" height="100%">{isPie?<PieChart><Pie data={data.map((d,i)=>({...d,fill:palette[i%palette.length]}))} dataKey="value" nameKey="name" innerRadius="50%" outerRadius="78%" paddingAngle={3} isAnimationActive={!reduced}/><Legend/><Tooltip formatter={n=>amount?money(n):n}/></PieChart>:
 <Component data={data} margin={{left:2,right:15,top:15,bottom:8}}><CartesianGrid vertical={false} stroke="#e4ebe5"/><XAxis dataKey="name" axisLine={false} tickLine={false} fontSize={12}/><YAxis width={55} tickLine={false} axisLine={false} fontSize={12}/><Tooltip formatter={n=>[amount?money(n):n,amount?'Revenue':'Units']}/>{kind==='line'?<Line type="monotone" dataKey="value" stroke="#166534" strokeWidth={3} isAnimationActive={!reduced}/>:<Bar dataKey="value" fill="#438757" radius={[7,7,0,0]} isAnimationActive={!reduced}/>}</Component>}</ResponsiveContainer></div>}</article>
}
export function RevenueCharts({data}){return <div className="two-grid"><Chart title="Daily revenue" data={data.daily} kind="line" caption="Last seven days" amount/><Chart title="Monthly sales" data={data.monthly} caption="Last six months" amount/></div>}
async function countExpiring(items){
 let n=0
 const end=offsetDate(today(),7)
 for(let i=0;i<items.length;i+=5){
  const groups=await Promise.all(items.slice(i,i+5).map(p=>admin.batches(p.productId)))
  for(const group of groups)n+=group.filter(b=>!b.expired&&b.quantity>0&&b.expiryDate<=end).length
 }
 return n
}
async function load(){
 const [stats,items,orders,payments,deliveries]=await Promise.all([admin.stats(),products(),admin.orders(),admin.payments(),admin.deliveries()])
 return {stats,items,orders,payments,deliveries,report:reportData(orders,payments,items)}
}
export default function AdminDashboard(){
 const query=useRemote(load)
 const expiring=useRemote(()=>countExpiring(query.data.items),[query.data],!!query.data)
 return <><PageTitle title="Dashboard" subtitle="Sales, stock and deliveries across your farm."><Link className="btn" to="/admin/reports">Sales reports</Link></PageTitle>
 <Result query={query}>{({stats:s,report:r,payments,deliveries})=><div className="stack">
 {(s.lowStockProducts>0||s.expiredBatches>0)&&<Link to="/admin/inventory" className="notice"><TriangleAlert/>{s.lowStockProducts} low-stock products · {s.expiredBatches} expired batches · Review inventory</Link>}
 <div className="metrics">{[['Total revenue',s.totalRevenue],['Orders',s.orders],['Customers',s.customers],['Products',s.products],['Active subscriptions',s.activeSubscriptions],['Available products',r.inStock],['Out of stock',r.out],['Pending orders',r.pending],['Today’s deliveries',deliveries.filter(d=>d.deliveryDate===today()&&d.deliveryStatus!=='CANCELLED').length],['Expiring in 7 days',expiring.data]].map(([key,value],i)=><Metric key={key} value={value} title={key} currency={!i}/>)}</div>
 <RevenueCharts data={r}/><div className="two-grid"><Chart title="Category sales" kind="pie" data={r.categories} caption="Paid item subtotals before discounts" amount/><Chart title="Order status" data={r.states} kind="pie" caption="All orders"/></div>
 <Chart title="Top-selling products" data={r.top} caption="Units on paid orders"/><h2>Recent transactions</h2><Transactions items={payments.slice(0,6)}/></div>}</Result></>
}
