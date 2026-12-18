import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Check, Circle, LockKeyhole, Mail } from 'lucide-react'
import toast from 'react-hot-toast'
import { ErrorText, Field, Submit } from '../../components/UI'
import { useAuth } from '../../context/AuthContext'
import { requestPasswordReset, resetPassword, verifyResetLink } from '../../services/authService'
import { emailRule, Password, passwordRule } from './LoginPage'

const rules = [
  ['12+ characters', value => value.length >= 12],
  ['Uppercase', value => /[A-Z]/.test(value)],
  ['Lowercase', value => /[a-z]/.test(value)],
  ['Number', value => /[0-9]/.test(value)],
]

function RequestLink() {
  const { state } = useLocation()
  const [sent, setSent] = useState('')
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } =
    useForm({ defaultValues: { email: state?.email || '' } })

  async function submit({ email }) {
    try {
      await requestPasswordReset(email.trim())
      setSent(email.trim())
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  return (
    <>
      <h1>{sent ? 'Check your email' : 'Forgot password?'}</h1>
      {sent ? (
        <>
          <p role="status">If <strong>{sent}</strong> has an account, you’ll receive a reset link.
            Open it within 10 minutes. Check your spam folder if it doesn’t arrive.</p>
          <button className="text-link reset-retry" onClick={() => setSent('')}>Try again or change email</button>
        </>
      ) : (
        <>
          <p>Enter your account email and we’ll send you a link to reset your password.</p>
          <form className="stack" noValidate onSubmit={handleSubmit(submit)}>
            <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
              error={errors.email} {...register('email', emailRule)} />
            <ErrorText>{errors.root?.message}</ErrorText>
            <Submit busy={isSubmitting}><Mail aria-hidden />Send reset link</Submit>
          </form>
        </>
      )}
      <p className="auth-switch"><Link to="/login" state={state}>Back to sign in</Link></p>
    </>
  )
}

function ResetForm({ email, token }) {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const { register, handleSubmit, watch, getValues, setError, formState: { errors, isSubmitting } } =
    useForm({ defaultValues: { email } })
  const password = watch('newPassword', '')

  async function submit(data) {
    try {
      await resetPassword({ ...data, token })
      if (user) logout()
      toast.success('Password reset. Sign in with your new password.')
      navigate('/login', { replace: true, state: { email } })
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  return (
    <>
      <h1>Reset password</h1>
      <p>Your email is verified. Choose a new password for your account.</p>
      <form className="stack reset-form" noValidate onSubmit={handleSubmit(submit)}>
        <Field label="Email address" type="email" readOnly autoComplete="username"
          error={errors.email} {...register('email', emailRule)} />
        <div>
          <Password label="New password" placeholder="At least 12 characters"
            error={errors.newPassword} field={register('newPassword', {
              required: 'Enter your new password.',
              validate: value => rules.every(([, test]) => test(value))
                ? passwordRule.validate(value) : 'Meet all four password requirements.',
              deps: ['confirmPassword'],
            })} />
          <ul className="password-rules" aria-label="Password requirements">
            {rules.map(([label, test]) => {
              const met = test(password)
              const Icon = met ? Check : Circle
              return <li key={label} className={met ? 'met' : ''}>
                <Icon aria-hidden size={13} /><span className="sr-only">{met ? 'Met' : 'Required'}</span> {label}
              </li>
            })}
          </ul>
        </div>
        <Password label="Confirm password" placeholder="Repeat your new password"
          error={errors.confirmPassword} field={register('confirmPassword', {
            required: 'Confirm your new password.',
            validate: value => value === getValues('newPassword') || 'Passwords must match.',
          })} />
        <ErrorText>{errors.root?.message}</ErrorText>
        <Submit busy={isSubmitting}><LockKeyhole aria-hidden />Reset password</Submit>
      </form>
      <p className="auth-switch"><Link to="/forgot-password">Request a new link</Link></p>
    </>
  )
}

function VerifyLink() {
  const { hash, pathname } = useLocation()
  const navigate = useNavigate()
  const [token] = useState(() => new URLSearchParams(hash.slice(1)).get('token'))
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (hash) navigate(pathname, { replace: true })
  }, [hash, navigate, pathname])

  useEffect(() => {
    if (!token) return
    let active = true
    verifyResetLink(token)
      .then(result => { if (active) setEmail(result.email) })
      .catch(e => { if (active) setError(e.message) })
    return () => { active = false }
  }, [token])

  if (email) return <ResetForm email={email} token={token} />
  if (token && !error) return <p role="status">Verifying your reset link…</p>
  return (
    <>
      <h1>Check your reset link</h1>
      <p role="alert">{error || 'Open the link in your email or request a new one.'}</p>
      <p className="auth-switch reset-retry"><Link to="/forgot-password">Request a new link</Link></p>
    </>
  )
}

export default function ForgotPasswordPage() {
  const { pathname } = useLocation()
  return pathname === '/reset-password' ? <VerifyLink /> : <RequestLink />
}
