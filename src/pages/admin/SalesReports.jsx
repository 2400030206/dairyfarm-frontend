import {useState} from 'react'
import {useRemote} from '../../hooks/useRemote'
import {sales,payments} from '../../services/adminService'
import {PageTitle,Result,Field} from '../../components/UI'
import {Metric,RevenueCharts} from './AdminDashboard'
import {today} from '../../utils/format'
import {reportData} from '../../utils/reports'
export default function SalesReports(){
 const [date,set]=useState(today())
 const query=useRemote(()=>sales(date),[date],!!date),transactions=useRemote(payments)
 return <><PageTitle title="Sales reports" subtitle="Successful collections in INR, based on India time."><Field type="date" label="Report date" required min="1970-01-01" max={today()} value={date} onChange={e=>set(e.target.value)}/></PageTitle>
 <Result query={query}>{s=><div className="metrics mb-5">{[['Day',s.dailySales],['Week to date',s.weeklySales],['Month to date',s.monthlySales],['All-time revenue',s.totalRevenue]].map(([title,value])=><Metric title={title} key={title} value={value} currency/>)}</div>}</Result>
 {date&&<Result query={transactions}>{tx=><RevenueCharts data={reportData([],tx,[],date)}/>}</Result>}</>
}
