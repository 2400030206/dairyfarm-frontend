import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { Check, Circle, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { ErrorText, Field, Submit } from '../../components/UI'
import { resetPassword } from '../../services/authService'
import { emailRule, Password, passwordRule } from './LoginPage'

const rules = [
  ['12+ characters', value => value.length >= 12],
  ['Uppercase', value => /[A-Z]/.test(value)],
  ['Lowercase', value => /[a-z]/.test(value)],
  ['Number', value => /[0-9]/.test(value)],
]

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const {
    register, handleSubmit, watch, getValues, setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: state?.email || '' } })
  const password = watch('newPassword', '')

  async function submit(data) {
    try {
      const email = data.email.trim()
      await resetPassword({ ...data, email })
      toast.success('Password reset. Sign in with your new password.')
      // Carry the shopping destination back to sign-in, but never the key or passwords.
      navigate('/login', { replace: true, state: { ...state, email } })
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  return (
    <>
      <h1>Reset password</h1>
      <p>Use your saved recovery key to set a new password.</p>
      <form className="stack reset-form" noValidate onSubmit={handleSubmit(submit)}>
        <Field label="Email address" type="email" autoComplete="email" placeholder="you@example.com"
          error={errors.email} {...register('email', emailRule)} />
        <Field label="Recovery key" type="password" autoComplete="off" maxLength={80}
          placeholder="Paste your saved key" error={errors.recoveryKey}
          {...register('recoveryKey', {
            required: 'Enter your recovery key.',
            validate: value => /^[A-HJ-NP-Z2-9]{32}$/i.test(value.replace(/[-\s]/g, '')) ||
              'Enter the 32 characters from your saved key.',
          })} />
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
        <Submit busy={isSubmitting}><KeyRound aria-hidden />Reset password</Submit>
        <details className="recovery-help">
          <summary>Where can I find my recovery key?</summary>
          <p>Use the key you saved from Profile or Admin Settings. If you don’t have one and can’t sign in, contact your store administrator for help.</p>
        </details>
      </form>
      <p className="auth-switch"><Link to="/login" state={state}>Back to sign in</Link></p>
    </>
  )
}
