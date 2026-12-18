import {LoaderCircle} from 'lucide-react'
export default function LoadingSpinner({label='Loading'}){
 return <span role="status" className="spinner"><LoaderCircle className="animate-spin" size={19}/><span className="sr-only">{label}</span></span>
}
