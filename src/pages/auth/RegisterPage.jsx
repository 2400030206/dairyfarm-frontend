import {Link,useNavigate,useLocation} from 'react-router-dom'
import {useForm} from 'react-hook-form'
import toast from 'react-hot-toast'
import {Field,Submit,ErrorText} from '../../components/UI'
import {registerCustomer} from '../../services/authService'
import {Password,emailRule,phoneRule,passwordRule} from './LoginPage'
export default function RegisterPage(){
 const {register,handleSubmit,watch,formState:{errors,isSubmitting},setError}=useForm()
 const navigate=useNavigate(),location=useLocation()
 const password=watch('password','')
 const score=[password.length>=8,password.length>=12,/[A-Z]/.test(password)&&/[a-z]/.test(password),/[^A-Za-z]/.test(password)].filter(Boolean).length
 async function submit(data){
  try{await registerCustomer(data);toast.success('Your account is ready. Sign in to continue.');navigate('/login',{replace:true,state:{...location.state,email:data.email}})}
  catch(error){setError('root',{message:error.message})}
 }
 return <><h1>Create an account</h1><p>Get fresh dairy delivered on your schedule.</p>
 <form className="stack register" noValidate onSubmit={handleSubmit(submit)}>
 <Field label="Full name" autoComplete="name" error={errors.fullName} {...register('fullName',{required:'Enter your full name.',validate:v=>v.trim().length>0||'Enter your name.',maxLength:100})}/>
 <Field label="Email address" type="email" autoComplete="email" error={errors.email} {...register('email',emailRule)}/>
 <Field label="Mobile number" type="tel" autoComplete="tel" maxLength={10} error={errors.mobileNumber} {...register('mobileNumber',phoneRule)}/>
 <Password field={register('password',passwordRule)} error={errors.password}/>
 {password&&<div className="strength" aria-live="polite"><meter value={score} max="4" low="2" high="3" optimum="4"/> {['Weak','Weak','Fair','Good','Strong'][score]}</div>}
 <Password label="Confirm password" field={register('confirmPassword',{required:'Confirm your password.',validate:v=>v===password||'Passwords must match.'})} error={errors.confirmPassword}/>
 <ErrorText>{errors.root?.message}</ErrorText><Submit busy={isSubmitting}>Create account</Submit></form>
 <p className="auth-switch">Already have an account? <Link to="/login" state={location.state}>Sign in</Link></p></>
}
