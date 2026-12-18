import {useForm} from 'react-hook-form'
import {Link,useNavigate} from 'react-router-dom'
import {useRemote} from '../../hooks/useRemote'
import {Field,Submit,ErrorText,Result,PageTitle} from '../../components/UI'
import {useAuth} from '../../context/AuthContext'
import {profile,updateProfile,changePassword} from '../../services/userService'
import {Password,passwordRule,phoneRule} from '../auth/LoginPage'
import toast from 'react-hot-toast'
import RecoveryKeyPanel from '../../components/RecoveryKeyPanel'
function ProfileForm({data}){
 const {register,handleSubmit,formState:{errors,isSubmitting},setError}=useForm({defaultValues:{fullName:data.fullName,mobileNumber:data.mobileNumber}})
 async function submit(body){try{await updateProfile(body);toast.success('Profile updated')}catch(e){setError('root',{message:e.message})}}
 return <form className="panel stack" noValidate onSubmit={handleSubmit(submit)}><h2>Your details</h2><Field label="Email" disabled value={data.email}/><Field label="Full name" error={errors.fullName} maxLength={100} {...register('fullName',{required:'Enter your full name.'})}/><Field label="Mobile number" error={errors.mobileNumber} {...register('mobileNumber',phoneRule)}/><ErrorText>{errors.root?.message}</ErrorText><Submit busy={isSubmitting}>Save profile</Submit></form>
}
export default function ProfilePage(){
 const query=useRemote(profile),navigate=useNavigate(),{logout}=useAuth()
 const {register,handleSubmit,watch,formState:{errors,isSubmitting},setError}=useForm()
 async function submit(body){try{await changePassword(body);logout();navigate('/login',{replace:true});toast.success('Password changed. Please sign in again.')}catch(e){setError('root',{message:e.message})}}
 return <><PageTitle title="Profile settings"><Link to="/addresses" className="text-link">Manage addresses</Link></PageTitle><div className="two-grid items-start"><Result query={query}>{data=><ProfileForm data={data}/>}</Result>
 <form className="panel stack" noValidate onSubmit={handleSubmit(submit)}><h2>Change password</h2><Password current label="Current password" field={register('currentPassword',{required:'Enter your current password.'})} error={errors.currentPassword}/><Password label="New password" field={register('newPassword',passwordRule)} error={errors.newPassword}/><Password label="Confirm new password" field={register('confirmPassword',{validate:v=>v===watch('newPassword')||'Passwords must match.'})} error={errors.confirmPassword}/><ErrorText>{errors.root?.message}</ErrorText><Submit busy={isSubmitting}>Update password</Submit></form></div>
 <RecoveryKeyPanel/></>
}
