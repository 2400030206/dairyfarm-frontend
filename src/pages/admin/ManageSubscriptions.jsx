import {useRemote} from '../../hooks/useRemote'
import {plans} from '../../services/subscriptionService'
import {PlanList} from '../customer/SubscriptionPage'
import {PageTitle} from '../../components/UI'
export default function ManageSubscriptions(){
 const list=useRemote(()=>plans(true))
 return <><PageTitle title="Milk subscriptions"/><PlanList admin query={list}/></>
}
