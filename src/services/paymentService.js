import api from './api'
export const onlineEnabled = import.meta.env.VITE_ONLINE_PAYMENTS === 'true'
export function openPaymentLink(order) {
  if (
    !/^https:\/\/razorpay\.me\/@[A-Za-z0-9_.-]+$/.test(order.paymentLink) ||
    order.paymentStatus !== 'PENDING' ||
    order.orderStatus !== 'PENDING_PAYMENT' ||
    !(Date.parse(order.expiresAt) > Date.now())
  ) {
    throw new Error('This payment link is unavailable. Check your order before paying.')
  }
  localStorage.setItem('dairyconnect.opened.' + order.orderNumber, String(Date.now()))
  window.location.assign(order.paymentLink)
}
export function submitReference(id, reference, screenshot) {
  const path = '/payments/razorpay-me/' + id
  if (!screenshot) return api.post(path + '/reference', { reference })
  const data = new FormData()
  data.append('reference', reference)
  data.append('screenshot', screenshot)
  return api.post(path + '/receipt', data)
}
export const paymentHistory = (page = 0) => api.get('/payments/history', { params: { page, size: 10 } })
let checkoutScript
function loadRazorpay() {
  if (window.Razorpay) return Promise.resolve()
  if (!checkoutScript)
    checkoutScript = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = resolve
      script.onerror = () => {
        checkoutScript = null
        reject(new Error('Unable to load Razorpay. Check your internet connection.'))
      }
      document.head.appendChild(script)
    })
  return checkoutScript
}
export async function pay(orderId) {
  if (!onlineEnabled) throw new Error('Online checkout is disabled. Choose cash on delivery.')
  const checkout = await api.post('/payments/create', { orderId })
  await loadRazorpay()
  const result = await new Promise((resolve, reject) => {
    const modal = new window.Razorpay({
      name: 'DairyConnect',
      key: checkout.keyId,
      amount: checkout.amountPaise,
      currency: checkout.currency,
      order_id: checkout.razorpayOrderId,
      theme: { color: '#166534' },
      handler: resolve,
      modal: { ondismiss: () => resolve(null) },
      retry: { enabled: false },
    })
    modal.on('payment.failed', () =>
      reject(new Error('Payment was declined. Check your order before retrying.')),
    )
    modal.open()
  })
  if (!result) return null
  return api.post('/payments/verify', {
    orderId,
    razorpayOrderId: result.razorpay_order_id,
    razorpayPaymentId: result.razorpay_payment_id,
    razorpaySignature: result.razorpay_signature,
  })
}
