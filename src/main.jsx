import {createRoot} from 'react-dom/client'
import {BrowserRouter} from 'react-router-dom'
import {Toaster} from 'react-hot-toast'
import {MotionConfig} from 'framer-motion'
import '@fontsource-variable/inter/wght.css'
import '@fontsource/poppins/latin-500.css'
import '@fontsource/poppins/latin-600.css'
import '@fontsource/poppins/latin-700.css'
import './index.css'
import './store.css'
import './responsive.css'
import App from './App'
import {AuthProvider} from './context/AuthContext'
import {CartProvider} from './context/CartContext'
import ConfirmDialog from './components/ConfirmDialog'
import {ErrorBoundary} from './components/UI'

createRoot(document.getElementById('root')).render(
<ErrorBoundary><BrowserRouter><MotionConfig reducedMotion="user"><AuthProvider><CartProvider><ConfirmDialog>
<App/><Toaster position="bottom-center" toastOptions={{duration:3400,style:{borderRadius:'16px',fontSize:'15px',color:'#172d23'}}}/>
</ConfirmDialog></CartProvider></AuthProvider></MotionConfig></BrowserRouter></ErrorBoundary>)


