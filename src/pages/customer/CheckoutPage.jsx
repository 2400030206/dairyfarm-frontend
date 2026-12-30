import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sunrise, Sunset, Check, Banknote, ExternalLink, Copy } from 'lucide-react'
import { AddressPicker } from './Addresses'
import { CartGuard, Summary, useCoupon } from './CartPage'
import { useCart } from '../../context/CartContext'
import { place, preview } from '../../services/orderService'
import {
  label,
  today,
  slotLabel,
  dateLabel,
  addressText,
  exactMoney,
  slotAvailable,
  firstDelivery,
} from '../../utils/format'
import { PageTitle, Field, ErrorText, Submit } from '../../components/UI'

export function Slots({ value, onChange, date, now }) {
  return (
    <div className="two-grid slots">
      {['MORNING', 'EVENING'].map((slot, i) => {
        const closed = date !== undefined && !slotAvailable(date, slot, now)
        return (
          <label key={slot} className={'choice ' + (closed ? 'unavailable' : value === slot ? 'chosen' : '')}>
            <input
              type="radio"
              name="slot"
              disabled={closed}
              checked={!closed && value === slot}
              onChange={() => onChange(slot)}
            />
            {i ? <Sunset /> : <Sunrise />}
            {slotLabel(slot)}
            {closed && <small>Closed</small>}
          </label>
        )
      })}
    </div>
  )
}
const methods = [
  ['CASH_ON_DELIVERY', Banknote],
  ['RAZORPAY_LINK', ExternalLink],
]
export function Steps({ current }) {
  return (
    <ol className="steps">
      {['Address', 'Delivery', 'Payment', 'Review', 'Confirmation'].map((step, i) => (
        <li
          key={step}
          className={i <= current ? 'current' : ''}
          aria-current={current === i ? 'step' : undefined}
        >
          <span>{i < current ? <Check /> : i + 1}</span>
          {step}
        </li>
      ))}
    </ol>
  )
}

function PaymentNote({ number }) {
  const [copy, setCopy] = useState('Copy order note')
  return (
    <div className="receipt-total">
      <p>
        Pay once on Razorpay.me. Paste this order number in “Add a note”, then return using Back or My Orders
        to submit your UTR within 15 minutes.
      </p>
      <code>{number}</code>
      <button
        type="button"
        className="text-link"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(number)
            setCopy('Copied')
          } catch {
            setCopy('Select the order number to copy it')
          }
        }}
      >
        <Copy />
        {copy}
      </button>
    </div>
  )
}

export default function CheckoutPage() {
  const [step, setStep] = useState(0),
    [address, setAddress] = useState(null)
  const [{ date, slot }, setDelivery] = useState(firstDelivery)
  const [now, setNow] = useState(Date.now)
  const [method, setMethod] = useState('CASH_ON_DELIVERY')
  const [checkoutId] = useState(() => crypto.randomUUID())
  const [review, setReview] = useState(null)
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [uncertain, setUncertain] = useState(false)
  const [coupon, change] = useCoupon(),
    { cart, reset, reload } = useCart(),
    navigate = useNavigate(),
    lock = useRef(false)
  const online = method === 'RAZORPAY_LINK'
  const unavailable = cart.items.some((i) => i.inStock === false)
  const closed = !slotAvailable(date, slot, now)

  useEffect(() => {
    const tick = () => setNow(Date.now())
    const timer = setInterval(tick, 10000)
    window.addEventListener('focus', tick)
    return () => {
      clearInterval(timer)
      window.removeEventListener('focus', tick)
    }
  }, [])
  function next(n) {
    if (n !== 3) setReview(null)
    setStep(n)
    setError('')
    window.scrollTo(0, 0)
  }
  async function submit() {
    if (lock.current || unavailable) return
    if (step === 0) {
      next(1)
      return
    }
    if (!slotAvailable(date, slot)) {
      next(1)
      setNow(Date.now())
      setError('Choose a future delivery slot.')
      return
    }
    if (step === 1) {
      next(2)
      return
    }
    const body = {
      addressId: address.addressId,
      expectedDeliveryDate: date,
      deliverySlot: slot,
      paymentMethod: method,
      couponCode: coupon.trim() || null,
      checkoutId,
    }
    lock.current = true
    setBusy(true)
    setError('')
    try {
      if (step === 2) {
        const quote = await preview(body)
        setReview(quote)
        next(3)
        lock.current = false
        setBusy(false)
        return
      }
      const reviewedItems = review.items.map(({ productId, quantity, unitPrice }) => ({
        productId,
        quantity,
        unitPrice,
      }))
      const order = await place({ ...body, expectedTotal: review.totalAmount, reviewedItems })
      const pending = order.orderStatus === 'PENDING_PAYMENT'
      navigate(pending ? '/payment/' + order.orderId : '/orders/' + order.orderId + '/confirmation', {
        replace: true,
        state: { launch: pending && online && order.paymentMethod === method },
      })
      reset()
    } catch (e) {
      if (step === 3 && (!e.status || (e.status >= 500 && e.status !== 503))) setUncertain(true)
      else {
        lock.current = false
        if (step === 3) next(2)
        reload()
      }
      setError(e.message)
      setBusy(false)
    }
  }
  return (
    <>
      <PageTitle title="Checkout" />
      <CartGuard>
        <Steps current={step} />
        <div className="checkout-grid">
          <section className="panel stack">
            {step === 0 && (
              <>
                <h2>Delivery address</h2>
                <AddressPicker selected={address} onSelect={setAddress} />
              </>
            )}
            {step === 1 && (
              <>
                <h2>Choose a delivery slot</h2>
                <Field
                  label="Delivery date"
                  type="date"
                  min={today()}
                  value={date}
                  onChange={(e) => {
                    const day = e.target.value
                    setDelivery({
                      date: day,
                      slot: slotAvailable(day, slot)
                        ? slot
                        : slotAvailable(day, 'MORNING')
                          ? 'MORNING'
                          : 'EVENING',
                    })
                  }}
                />
                <Slots date={date} now={now} value={slot} onChange={(slot) => setDelivery({ date, slot })} />
                <small>All times are in IST. Booking closes when the slot starts.</small>
              </>
            )}
            {step === 2 && (
              <>
                <h2>Payment method</h2>
                {methods.map(([key, Icon]) => (
                  <label key={key} className={'choice ' + (key === method ? 'chosen' : '')}>
                    <input
                      type="radio"
                      name="method"
                      value={key}
                      checked={key === method}
                      disabled={busy}
                      onChange={() => setMethod(key)}
                    />
                    <Icon />
                    {label(key)}
                  </label>
                ))}
                {online && (
                  <p>
                    Review your total before paying. An admin will verify your transaction after you submit
                    the reference.
                  </p>
                )}
              </>
            )}
            {step === 3 && (
              <>
                <h2>Review your order</h2>
                <h3>{address.fullName}</h3>
                <p>
                  {addressText(address)}
                  <br />
                  {address.phoneNumber}
                </p>
                <p>
                  {dateLabel(date)} · {slotLabel(slot)} IST
                </p>
                <div className="split">
                  <strong>{label(method)}</strong>
                  <b>{exactMoney(review.totalAmount)}</b>
                </div>
                {online && <PaymentNote number={'DF-' + checkoutId} />}
              </>
            )}
            {unavailable && (
              <p className="danger-text">
                An item is unavailable. <Link to="/cart">Update your cart</Link>
              </p>
            )}
            {step > 0 && closed && (
              <p className="danger-text">This slot has closed. Choose a later delivery.</p>
            )}
            {busy && (
              <p role="status">
                {step === 2 ? 'Checking stock, prices and discount…' : 'Creating your order…'}
              </p>
            )}
            <ErrorText>{error}</ErrorText>
            {uncertain ? (
              <p>
                We couldn’t confirm whether the order was received.{' '}
                <Link className="text-link" to="/orders">
                  Check your orders before trying again
                </Link>
              </p>
            ) : (
              <div className="actions">
                {step > 0 ? (
                  <button disabled={busy} className="btn outline" onClick={() => next(step - 1)}>
                    Back
                  </button>
                ) : (
                  <Link className="btn outline" to="/cart">
                    Back to cart
                  </Link>
                )}
                <Submit
                  busy={busy}
                  disabled={busy || !address || unavailable || (step > 0 && closed)}
                  onClick={submit}
                >
                  {step < 3 ? 'Continue' : online ? 'Proceed to Payment' : 'Place Order'}
                </Submit>
              </div>
            )}
          </section>
          <Summary details coupon={coupon} onCoupon={change} review={review} busy={busy} />
        </div>
      </CartGuard>
    </>
  )
}
