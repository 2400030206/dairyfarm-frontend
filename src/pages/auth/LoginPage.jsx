import { useState } from 'react'
import { Link, useLocation, useOutletContext } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../../context/AuthContext'
import { add, save } from '../../services/cartService'
import { Field, Submit, ErrorText } from '../../components/UI'

export function Password({ label = 'Password', field, error, current = false, placeholder }) {
  const [show, setShow] = useState(false)
  return (
    <Field label={label} error={error}>
      <span className="password">
        <input
          {...field}
          type={show ? 'text' : 'password'}
          autoComplete={current ? 'current-password' : 'new-password'}
          aria-invalid={!!error}
          placeholder={placeholder || (current ? 'Enter your password' : 'At least 8 characters')}
        />
        <button
          className="icon"
          type="button"
          aria-label={(show ? 'Hide ' : 'Show ') + label.toLowerCase()}
          onClick={() => setShow(!show)}
        >
          {show ? <EyeOff /> : <Eye />}
        </button>
      </span>
    </Field>
  )
}
export const emailRule = {
  required: 'Enter your email.',
  maxLength: { value: 200, message: 'Use at most 200 characters.' },
  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address.' },
}
export const phoneRule = {
  required: 'Enter your mobile number.',
  pattern: { value: /^[6-9]\d{9}$/, message: 'Use a 10-digit Indian mobile number.' },
}
export const passwordRule = {
  required: 'Enter a password.',
  minLength: { value: 8, message: 'Use at least 8 characters.' },
  validate: (p) => new TextEncoder().encode(p).length <= 72 || 'Use at most 72 UTF-8 bytes.',
}
export default function LoginPage() {
  const { signIn } = useAuth(),
    setDestination = useOutletContext(),
    location = useLocation()
  const { action, plan } = location.state || {}
  const message =
    action?.type === 'save'
      ? 'Sign in to save ' + action.name + ' to your wishlist.'
      : action
        ? 'Sign in to add ' +
          action.qty +
          ' × ' +
          action.name +
          ' to your cart' +
          (action.type === 'buy' ? ' and continue to checkout.' : '.')
        : plan
          ? 'Sign in to finish setting up your milk deliveries.'
          : 'Sign in to your DairyConnect account.'
  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({ defaultValues: { email: location.state?.email || '' } })
  async function resumeShopping() {
    try {
      if (action.type === 'save') {
        await save(action.productId)
        setDestination('/wishlist')
        toast.success('Saved to wishlist')
      } else if (action.type === 'add' || action.type === 'buy') {
        await add(action.productId, action.qty)
        setDestination(action.type === 'buy' ? '/checkout' : '/cart')
        toast.success(action.name + ' added to cart')
      }
    } catch (error) {
      // Keep the new session, but return to the product if it can no longer be added.
      toast.error(error.message)
    }
  }
  async function submit(data) {
    try {
      const role = await signIn(data, action ? resumeShopping : undefined)
      if (!action || role === 'ROLE_ADMIN') toast.success('Welcome back!')
    } catch (error) {
      setError('root', { message: error.message })
    }
  }
  return (
    <>
      <h1>Welcome back</h1>
      <p>{message}</p>
      <form className="stack" noValidate onSubmit={handleSubmit(submit)}>
        <Field
          label="Email address"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email}
          {...register('email', emailRule)}
        />
        <Password
          current
          field={register('password', { required: 'Enter your password.' })}
          error={errors.password}
        />
        <div className="login-options">
          <label className="check">
            <input type="checkbox" {...register('remember')} />
            Remember me on this device
          </label>
          <Link to="/forgot-password" state={{ ...location.state, email: watch('email') }}>
            Forgot password?
          </Link>
        </div>
        <ErrorText>{errors.root?.message}</ErrorText>
        <Submit busy={isSubmitting}>Sign in</Submit>
      </form>
      <p className="auth-switch">
        New to DairyConnect?{' '}
        <Link to="/register" state={location.state}>
          Create an account
        </Link>
      </p>
    </>
  )
}
