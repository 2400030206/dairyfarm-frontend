import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Clock3, Copy, ExternalLink } from 'lucide-react'
import { ErrorText, Field, Status, Submit } from '../../components/UI'
import { dateLabel, exactMoney } from '../../utils/format'
import { openPaymentLink, submitReference } from '../../services/paymentService'

export default function RazorpayMe({ order, refresh }) {
  const { orderId, orderNumber, totalAmount, expiresAt } = order
  const key = 'dairyconnect.opened.' + orderNumber
  const [opened, setOpened] = useState(() => localStorage.getItem(key) !== null)
  const [submitted, setSubmitted] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [copy, setCopy] = useState('Copy note')
  const [expired, setExpired] = useState(false)
  const lock = useRef(false)
  const pending = submitted || order.paymentStatus === 'UNDER_VERIFICATION'
  const tracking = (
    <Link className="text-link" to={'/orders/' + orderId}>
      Track order #{orderId}
    </Link>
  )

  useEffect(() => {
    if (pending) {
      localStorage.removeItem(key)
      return
    }
    function sync(event) {
      if (event.key !== key) return
      setOpened(true)
      refresh()
    }
    window.addEventListener('storage', sync)
    const timer = setTimeout(() => setExpired(true), Math.max(0, Date.parse(expiresAt) - Date.now()))
    return () => {
      clearTimeout(timer)
      window.removeEventListener('storage', sync)
    }
  }, [expiresAt, pending, key, refresh])

  async function copyNote() {
    try {
      await navigator.clipboard.writeText(orderNumber)
      setCopy('Copied')
    } catch {
      setCopy('Select and copy the note above')
    }
  }
  function openPayment() {
    if (busy || Date.now() >= Date.parse(expiresAt)) return
    try {
      openPaymentLink(order)
      setOpened(true)
    } catch (e) {
      setError(e.message)
    }
  }
  async function submit(e) {
    e.preventDefault()
    if (lock.current) return
    const reference = e.currentTarget.elements.reference.value.trim()
    if (!/^(pay_[a-zA-Z0-9]{6,80}|(?=[a-zA-Z0-9]*[0-9])[a-zA-Z0-9]{6,35})$/.test(reference)) {
      setError('Enter the payment ID starting with pay_ or your bank reference without spaces.')
      return
    }
    const file = e.currentTarget.elements.screenshot.files[0]
    if (file && (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 2097152)) {
      setError('Choose a PNG or JPEG screenshot up to 2 MB.')
      return
    }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      const result = await submitReference(orderId, reference, file)
      if (result.status !== 'UNDER_VERIFICATION')
        throw new Error('Check your payment history for the latest status.')
      setSubmitted(true)
      refresh()
    } catch (e) {
      setError(e.message + ' If you already paid, do not pay again.')
      refresh()
    } finally {
      lock.current = false
      setBusy(false)
    }
  }
  if (pending)
    return (
      <section className="panel stack result-box" aria-live="polite">
        <Clock3 />
        <h1>Payment under review</h1>
        <Status value="UNDER_VERIFICATION" />
        <p>Payment submitted. Waiting for admin verification.</p>
        <p>
          We received your reference for {exactMoney(totalAmount)}. Please don’t pay again. We’ll confirm your
          order after an admin checks the transaction in Razorpay.
        </p>
        {tracking}
        <Link className="text-link" to="/payments">
          Payment history
        </Link>
      </section>
    )
  if (expired)
    return (
      <section className="panel stack receipt-panel">
        <h1>Reservation expired</h1>
        <p>
          Please don’t pay for this order. If you already paid, keep your receipt and{' '}
          <Link className="text-link" to="/contact">
            contact the store
          </Link>
          .
        </p>
        {tracking}
      </section>
    )
  return (
    <section className="panel stack receipt-panel">
      <h1>Online Payment via Razorpay.me</h1>
      <div className="receipt-total">
        <span>Exact amount to pay</span>
        <strong>{exactMoney(totalAmount)}</strong>
        <div className="split">
          <b>Order note</b>
          <button type="button" className="text-link" onClick={copyNote}>
            <Copy />
            {copy}
          </button>
        </div>
        <code>{orderNumber}</code>
      </div>
      <div className="stack">
        <p>
          Enter the exact amount and paste the order note in “Add a note” on Razorpay.me. Use Back or My
          Orders to return here after paying.
        </p>
        {opened ? (
          <>
            <b>Already paid? Submit your reference below. Don’t pay again.</b>
            <button className="text-link" disabled={busy} onClick={() => setOpened(false)}>
              I haven’t paid and need the link again
            </button>
          </>
        ) : (
          <button className="btn" disabled={busy} onClick={openPayment}>
            Open Razorpay.me <ExternalLink />
          </button>
        )}
        <small>Submit your reference by {dateLabel(expiresAt, true)} IST to keep your reservation.</small>
      </div>
      <form className="stack receipt-form" onSubmit={submit}>
        <Field label="Order ID" name="orderId" readOnly value={orderId} />
        <Field
          label="UPI transaction ID / UTR number"
          name="reference"
          required
          maxLength={84}
          autoComplete="off"
          spellCheck={false}
          hint="Use the pay_ ID from Razorpay or the transaction reference from your bank."
        />
        <Field
          label="Payment screenshot (optional)"
          type="file"
          name="screenshot"
          accept="image/png,image/jpeg"
          hint="PNG or JPEG up to 2 MB. Hide unrelated personal details."
        />
        {busy && <p role="status">Submitting your payment reference…</p>}
        <ErrorText>{error}</ErrorText>
        <Submit busy={busy}>Submit for verification</Submit>
        <small>Your order will be confirmed after an admin verifies the payment.</small>
      </form>
      {tracking}
    </section>
  )
}
