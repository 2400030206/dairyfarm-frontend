import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Copy, KeyRound } from 'lucide-react'
import toast from 'react-hot-toast'
import { ErrorText, Submit } from './UI'
import { Password } from '../pages/auth/LoginPage'
import { createRecoveryKey } from '../services/authService'

export default function RecoveryKeyPanel() {
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState('')
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } = useForm()

  function close() {
    setOpen(false)
    setKey('')
    reset()
  }

  async function generate({ currentPassword }) {
    try {
      const { recoveryKey } = await createRecoveryKey(currentPassword)
      reset()
      setKey(recoveryKey)
    } catch (error) {
      setError('root', { message: error.message })
    }
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(key)
      toast.success('Recovery key copied. Save it somewhere private.')
    } catch {
      toast.error('Select the key and copy it manually.')
    }
  }

  return (
    <section className="panel stack recovery-panel">
      <h2>Account recovery</h2>
      {key ? (
        <>
          <p role="status">Save this single-use key in a password manager. You won’t be able to view it again.</p>
          <code>{key}</code>
          <div className="actions">
            <button className="btn outline" onClick={copyKey}><Copy />Copy key</button>
            <button className="btn" onClick={close}>I’ve saved my key</button>
          </div>
        </>
      ) : open ? (
        <form className="stack" onSubmit={handleSubmit(generate)} noValidate>
          <p>A new key immediately replaces any previous key. Confirm your current password to continue.</p>
          <Password current label="Current password" error={errors.currentPassword}
            field={register('currentPassword', { required: 'Enter your current password.' })} />
          <ErrorText>{errors.root?.message}</ErrorText>
          <div className="actions">
            <Submit busy={isSubmitting}>Generate key</Submit>
            <button type="button" className="btn outline" disabled={isSubmitting} onClick={close}>Cancel</button>
          </div>
        </form>
      ) : (
        <>
          <p>Save a recovery key now so you can reset your password if you forget it. Create a new one after each reset.</p>
          <div><button className="btn outline" onClick={() => setOpen(true)}><KeyRound />Create recovery key</button></div>
        </>
      )}
    </section>
  )
}
