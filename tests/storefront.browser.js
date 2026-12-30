import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { preview } from 'vite'
import { chromium } from 'playwright'

let server, browser, baseURL
before(async () => {
  server = await preview({ preview: { host: '127.0.0.1', port: 4190, strictPort: false }, logLevel: 'error' })
  baseURL = 'http://127.0.0.1:' + server.httpServer.address().port
  const channel =
    process.env.BROWSER_CHANNEL || (existsSync(chromium.executablePath()) ? undefined : 'chrome')
  browser = await chromium.launch({ channel })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

const categories = ['Milk', 'Curd', 'Ghee', 'Paneer', 'Butter', 'Cheese', 'Buttermilk', 'Yogurt'].map(
  (categoryName, i) => ({ categoryName, categoryId: i + 1 }),
)
const milk = {
  productId: 1,
  productName: 'Cow Milk',
  category: categories[0],
  unit: 'litre',
  stockQuantity: 50,
  available: true,
  price: 52,
}
const items = [milk, { ...milk, productId: 2, productName: 'Buffalo Milk', price: 65 }]
const pageOf = (content) => ({ content, page: { number: 0, totalPages: 1, totalElements: content.length } })
const ratings = { averageRating: 0, reviews: pageOf([]) }

// All storefront requests are intercepted. No account or order is created on a running API.
async function shop(t, { width = 390, review, failAdd = false, catalog = items, apiHandlers = {} } = {}) {
  const page = await browser.newPage({ baseURL, viewport: { width, height: 860 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(8000)
  const errors = [],
    writes = []
  let cart = { items: [], total: 0 },
    wishlist = []
  page.on('pageerror', (e) => errors.push(e.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  await page.route('**/api/**', async (route) => {
    const req = route.request()
    const { pathname, searchParams } = new URL(req.url())
    const key = req.method() + ' ' + pathname
    if (req.method() === 'OPTIONS')
      return route.fulfill({
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': 'authorization,content-type',
          'Access-Control-Allow-Methods': 'GET,POST,PUT,PATCH,DELETE',
        },
      })
    if (req.method() !== 'GET') writes.push({ key, body: req.headers()['content-type']?.startsWith('multipart/') ? req.postDataBuffer().toString('latin1') : req.postDataJSON() })
    const send = (json, status = 200) =>
      route.fulfill({ json, status, headers: { 'Access-Control-Allow-Origin': '*' } })
    if (apiHandlers[key]) return apiHandlers[key](send, req)
    if (pathname.startsWith('/api/reviews/product/')) {
      if (review) return review(pathname, send)
      return send(ratings)
    }
    switch (key) {
      case 'GET /api/categories':
        return send(categories)
      case 'GET /api/products/available':
        return send(pageOf(items))
      case 'GET /api/products/search': {
        const q = (searchParams.get('name') || '').toLowerCase()
        return send(
          pageOf(
            catalog.filter(
              (p) =>
                p.productName.toLowerCase().includes(q) &&
                p.price >= Number(searchParams.get('minPrice') || 0) &&
                p.price <= Number(searchParams.get('maxPrice') || Infinity),
            ),
          ),
        )
      }
      case 'GET /api/products/1':
        return send(milk)
      case 'GET /api/products/2':
        return send(items[1])
      case 'POST /api/auth/register':
        return send({}, 201)
      case 'POST /api/auth/forgot-password':
        return send({}, 202)
      case 'POST /api/auth/verify-reset-link':
        return req.postDataJSON().token === 'test-email-link'
          ? send({ email: 'customer@example.test' })
          : send({ message: 'This reset link is invalid or expired. Request a new link.' }, 400)
      case 'POST /api/auth/reset-password':
        return req.postDataJSON().token === 'test-email-link'
          ? route.fulfill({ status: 204, headers: { 'Access-Control-Allow-Origin': '*' } })
          : send({ message: 'This reset link is invalid or expired.' }, 400)
      case 'POST /api/auth/login': {
        const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString(
          'base64url',
        )
        return send({ token: 'test.' + payload + '.test', role: 'ROLE_USER', userId: 1 })
      }
      case 'GET /api/users/profile':
        return send({ userId: 1, fullName: 'Test Shopper' })
      case 'GET /api/cart':
        return send(cart)
      case 'POST /api/cart/add': {
        if (failAdd) return send({ message: 'This product just sold out.' }, 409)
        const { quantity } = req.postDataJSON()
        cart = {
          items: [{ ...milk, itemId: 1, quantity, unitPrice: 52, inStock: true, subtotal: quantity * 52 }],
          total: quantity * 52,
        }
        return send(cart)
      }
      case 'POST /api/wishlist/1':
        wishlist = [milk]
        return send(milk)
      case 'GET /api/wishlist':
        return send(wishlist)
      case 'GET /api/addresses':
        return send([])
      case 'GET /api/orders/my-orders':
        return send(pageOf([]))
      case 'GET /api/subscriptions/my-subscriptions':
        return send(pageOf([]))
      default:
        errors.push(key)
        return send({}, 404)
    }
  })
  return { page, writes }
}

async function login(page) {
  await page.locator('input[name=email]').fill('customer@example.test')
  await page.locator('input[name=password]').fill('SamplePassword1')
  await page.getByRole('button', { name: 'Sign in' }).click()
}

async function session(page, role) {
  const payload = Buffer.from(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 3600 })).toString('base64url')
  await page.addInitScript(value => sessionStorage.setItem('dairyconnect.session', value),
    JSON.stringify({ role, token: 'test.' + payload + '.test' }))
}

const orderNumber = 'DF-dbe16c76-667c-47af-b7a3-254903ad9dc1'
const previewItem = { ...milk, quantity: 1, unitPrice: 52, subtotal: 52, inStock: true }
const link = 'https://razorpay.me/@akkinenisaisathwik'
test('review persists the link, redirects once and keeps the reference under verification', async t => {
  const order = {
    orderId: 91, orderNumber, totalAmount: 47.25, paymentMethod: 'RAZORPAY_LINK', paymentLink: link,
    orderStatus: 'PENDING_PAYMENT', paymentStatus: 'PENDING', expiresAt: new Date(Date.now() + 900000),
  }
  const { page, writes } = await shop(t, { width: 360, apiHandlers: {
    'GET /api/cart': send => send({ items: [previewItem], total: 52 }),
    'GET /api/addresses': send => send([{ addressId: 1, fullName: 'Test Shopper', city: 'Pune' }]),
    'POST /api/orders/preview': send => send({items:[previewItem],discount:4.75,totalAmount:47.25}),
    'POST /api/orders/place': (send,req) => {
      order.orderNumber = 'DF-' + req.postDataJSON().checkoutId
      return send(order)
    },
    'GET /api/orders/91': send => send(order),
    'POST /api/payments/razorpay-me/91/reference': send => {
      order.paymentStatus = 'UNDER_VERIFICATION'
      order.expiresAt = null
      return send({ status: order.paymentStatus })
    },
  }})
  await session(page, 'ROLE_USER')
  let redirects = 0
  await page.route('https://razorpay.me/**', route => {
    redirects++
    return route.fulfill({ contentType:'text/html',body: 'Payment page' })
  })
  await page.goto('/checkout')
  await page.locator('input[name=address]').check()
  const next = page.getByRole('button', { name: 'Continue', exact: true })
  await next.click()
  await next.click()
  assert.equal(await page.getByRole('radio').count(), 2)
  const online=page.getByRole('radio', { name: 'Online Payment via Razorpay.me' })
  await online.check()
  await next.click()
  await page.getByText('Review your order').waitFor()
  await page.getByRole('button',{name:'Back',exact:true}).click()
  assert.equal(await online.isChecked(),true)
  await next.click()
  await page.getByText('Online Payment via Razorpay.me',{exact:true}).waitFor()
  await page.locator('section').getByText('₹47.25', { exact: true }).first().waitFor()
  assert.equal(await page.getByText('Cash On Delivery').count(),0)
  const note=await page.locator('.receipt-total code').textContent()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.getByRole('button', { name: 'Proceed to Payment' }).evaluate(el=>{el.click();el.click()})
  await page.waitForURL(link)
  assert.equal(redirects,1)
  assert.equal(order.orderNumber,note)
  const calls=writes.filter(w=>w.key==='POST /api/orders/place')
  assert.equal(calls.length,1)
  assert.equal(calls[0].body.paymentMethod,'RAZORPAY_LINK')
  assert.equal(calls[0].body.expectedTotal,47.25)
  await page.goBack()
  await page.waitForURL('**/payment/91')
  await page.getByText(/I haven’t paid/).waitFor()
  assert.equal(await page.locator('[name=orderId]').inputValue(),'91')
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await page.locator('[name=reference]').fill(' 612345678901 ')
  await page.getByRole('button', { name: 'Submit for verification' }).click()
  await page.getByText('Payment submitted. Waiting for admin verification.').waitFor()
  assert.deepEqual(writes.at(-1), { key: 'POST /api/payments/razorpay-me/91/reference', body: { reference: '612345678901' } })
  await page.reload()
  await page.getByText('Under Verification',{exact:true}).waitFor()
  assert.equal(await page.locator('[name=reference]').count(), 0)
  assert.equal(redirects,1)
  assert.equal(writes.length, 4)
})

test('receipt upload includes the order and reference and keeps a duplicate editable', async t=>{
 const {page,writes}=await shop(t,{apiHandlers:{
  'GET /api/orders/99': send=>send({orderId:99,orderNumber,totalAmount:52,paymentMethod:'RAZORPAY_LINK',paymentLink:link,
   orderStatus:'PENDING_PAYMENT',paymentStatus:'PENDING',expiresAt:new Date(Date.now()+900000)}),
  'POST /api/payments/razorpay-me/99/receipt':send=>send({message:'Payment reference already submitted'},409),
 }})
 await session(page,'ROLE_USER')
 await page.goto('/payment/99')
 await page.locator('[name=reference]').fill('612345678901')
 await page.locator('[name=screenshot]').setInputFiles({name:'receipt.png',mimeType:'image/png',buffer:Buffer.from('file-content')})
 await page.getByRole('button',{name:'Submit for verification'}).click()
 await page.getByText(/Payment reference already submitted/).waitFor()
 assert.match(writes[0].body,/612345678901/)
 assert.match(writes[0].body,/receipt.png/)
 assert.equal(await page.getByText('Payment successful').count(),0)
})

test('cash orders go straight to order confirmation without a payment call', async t => {
  const order = { orderId: 92, orderNumber, paymentMethod: 'CASH_ON_DELIVERY',
    orderStatus: 'PLACED', paymentStatus: 'PENDING', totalAmount: 52, deliverySlot: 'MORNING' }
  const { page, writes } = await shop(t, { apiHandlers: {
    'GET /api/cart': send => send({ items: [{ ...milk, itemId: 1, quantity: 1, subtotal: 52 }], total: 52 }),
    'GET /api/addresses': send => send([{ addressId: 1, fullName: 'Test Shopper', city: 'Pune' }]),
    'POST /api/orders/preview': send => send({items:[previewItem],discount:0,totalAmount:52}),
    'POST /api/orders/place': send => send(order),
    'GET /api/orders/92': send => send(order),
  }})
  await session(page, 'ROLE_USER')
  await page.goto('/checkout')
  await page.locator('[name=address]').check()
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Continue', exact: true }).click()
  await page.getByRole('button', { name: 'Place Order' }).click()
  await page.getByText('Order confirmed').waitFor()
  assert.equal(writes.length, 2)
  assert.equal(writes[1].body.paymentMethod, 'CASH_ON_DELIVERY')
  assert.equal(await page.getByText('Payment successful').count(), 0)
})

test('Standard Checkout uses its own create and verify endpoints when enabled', async t => {
  const order = { orderId: 93, orderNumber, paymentMethod: 'UPI',
    orderStatus: 'PENDING_PAYMENT', paymentStatus: 'PENDING', totalAmount: 52,
    expiresAt: new Date(Date.now() + 900000) }
  const { page, writes } = await shop(t, { apiHandlers: {
    'GET /api/orders/93': send => send(order),
    'POST /api/payments/create': send => send({ amountPaise: 5200, currency: 'INR', razorpayOrderId: 'order_qa' }),
    'POST /api/payments/verify': send => {
      order.paymentStatus = 'PAID'
      order.orderStatus = 'PLACED'
      return send({ status: 'PAID' })
    },
  }})
  await session(page, 'ROLE_USER')
  await page.addInitScript(() => {
    window.Razorpay = class {
      constructor(config) { this.config = config }
      on() {}
      open() {
        this.config.handler({ razorpay_order_id: this.config.order_id, razorpay_payment_id: 'pay_example', razorpay_signature: 'test' })
      }
    }
  })
  await page.goto('/payment/93')
  await page.getByText('Payment pending', { exact: true }).waitFor()
  if (await page.getByText(/Online payments are unavailable/).count()) {
    assert.equal(writes.length, 0)
    return
  }
  await page.getByRole('button', { name: /with Razorpay/ }).click()
  await page.getByText('Payment successful').waitFor()
  assert.deepEqual(writes.map(w => w.key), ['POST /api/payments/create', 'POST /api/payments/verify'])
  assert.equal(writes[1].body.razorpayOrderId, 'order_qa')
})

test('admin enters independent dashboard evidence and can correct a mismatch before verification', async t => {
  const payment = {
    paymentId: 1, orderId: 91, orderNumber, amount: 47.25, paymentMethod: 'RAZORPAY_LINK',
    customerName: 'Test Shopper', customerEmail: 'shopper@example.test',
    status: 'UNDER_VERIFICATION', submittedReference: '612345678901', createdAt: new Date(),
  }
  const { page, writes } = await shop(t, { width: 1366, apiHandlers: {
    'GET /api/admin/dashboard': send => send({}),
    'GET /api/admin/payments': send => send(pageOf([payment])),
    'POST /api/admin/orders/91/razorpay-me/verify': (send, req) => {
      if (req.postDataJSON().amount !== '47.25') return send({ message: 'Amount mismatch' }, 400)
      payment.status = 'PAID'
      payment.transactionId = 'pay_abc1234567'
      return send(payment)
    },
  }})
  await session(page, 'ROLE_ADMIN')
  await page.goto('/admin/payments')
  await page.getByLabel('Filter payments').selectOption('UNDER_VERIFICATION')
  await page.getByText('shopper@example.test').waitFor()
  await page.getByRole('button', { name: 'Review payment' }).click()
  const form = page.getByRole('dialog')
  const field = name => form.locator('[name=' + name + ']')
  for (const name of ['orderNumber', 'transactionId', 'amount', 'utr']) assert.equal(await field(name).inputValue(), '')
  await field('orderNumber').fill(orderNumber)
  await field('transactionId').fill('pay_abc1234567')
  await field('amount').fill('47.26')
  await field('utr').fill('612345678901')
  const verify = form.getByRole('button', { name: 'Verify and confirm order' })
  await verify.click()
  assert.equal(writes.length, 0)
  await field('captured').check()
  await verify.click()
  await form.getByText('Amount mismatch').waitFor()
  await field('amount').fill('47.25')
  await verify.click()
  await form.waitFor({state:'hidden'})
  await page.getByLabel('Filter payments').selectOption('PAID')
  await page.locator('.status.PAID').waitFor()
  assert.equal(writes.length, 2)
  assert.deepEqual(writes[1].body, { orderNumber, transactionId: 'pay_abc1234567', amount: '47.25', utr: '612345678901', captured: true })
})

test('My Orders links a pending receipt and shows the submitted reference on tracking', async t=>{
 const order={orderId:94,orderNumber,totalAmount:52,paymentMethod:'RAZORPAY_LINK',paymentStatus:'PENDING',
  orderStatus:'PENDING_PAYMENT',items:[previewItem],deliverySlot:'EVENING',orderDate:new Date()}
 const {page}=await shop(t,{apiHandlers:{
  'GET /api/orders/my-orders':send=>send(pageOf([order])),
  'GET /api/orders/94/track':send=>send({order:{...order,paymentStatus:'UNDER_VERIFICATION',submittedReference:'612345678912'},history:[]}),
 }})
 await session(page,'ROLE_USER')
 await page.goto('/orders')
 await page.getByText('Online Payment via Razorpay.me').waitFor()
 assert.equal(await page.getByRole('link',{name:'Submit payment reference'}).getAttribute('href'),'/payment/94')
 await page.getByRole('link',{name:'Track order',exact:true}).click()
 await page.getByText(/612345678912/).waitFor()
 assert.equal(await page.getByRole('button',{name:'Cancel order'}).count(),0)
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
})

test('requesting an email link never exposes the password fields', async (t) => {
  const { page, writes } = await shop(t, { width: 360 })
  await page.goto('/login')
  await page.locator('[name=email]').fill('customer@example.test')
  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.waitForURL('**/forgot-password')
  const field = page.locator('[name=email]')
  assert.equal(await field.inputValue(), 'customer@example.test')
  assert.equal(await page.locator('input').count(), 1)
  await field.fill('invalid')
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await page.getByText('Enter a valid email address.').waitFor()
  assert.equal(writes.length, 0)
  await field.fill('customer@example.test')
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await page.getByRole('heading', { name: 'Check your email' }).waitFor()
  assert.deepEqual(writes[0], { key: 'POST /api/auth/forgot-password', body: { email: 'customer@example.test' } })
  assert.equal(await page.locator('input').count(), 0)
})

test('only a verified link opens the three-field reset form, then returns to sign-in', async (t) => {
  const { page, writes } = await shop(t, { width: 360 })
  await page.goto('/reset-password#token=test-email-link')
  const field = name => page.locator('[name=' + name + ']')
  await field('newPassword').waitFor()
  assert.equal(new URL(page.url()).hash, '')
  assert.deepEqual(await page.locator('input').evaluateAll(nodes => nodes.map(n => n.name)),
    ['email', 'newPassword', 'confirmPassword'])
  assert.equal(await field('email').inputValue(), 'customer@example.test')
  assert.equal(await field('email').isEditable(), false)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)
  await field('newPassword').fill('lowercaseonly')
  await field('confirmPassword').fill('NotMatching1')
  const submit = page.getByRole('button', { name: 'Reset password', exact: true })
  await submit.click()
  await page.getByText('Meet all four password requirements.').waitFor()
  await page.getByText('Passwords must match.').waitFor()
  assert.equal(writes.length, 1)
  await field('newPassword').fill('NewPassword321')
  await field('confirmPassword').fill('NewPassword321')
  for (const [name, label] of [['newPassword', 'new password'], ['confirmPassword', 'confirm password']]) {
    await page.getByRole('button', { name: 'Show ' + label }).click()
    assert.equal(await field(name).getAttribute('type'), 'text')
    await page.getByRole('button', { name: 'Hide ' + label }).click()
    assert.equal(await field(name).getAttribute('type'), 'password')
  }
  await submit.click()
  await page.waitForURL('**/login')
  assert.equal(await field('email').inputValue(), 'customer@example.test')
  assert.equal(await field('password').inputValue(), '')
  assert.equal(writes.at(-1).key, 'POST /api/auth/reset-password')
  assert.equal(await page.evaluate(() => /NewPassword321|test-email-link/.test(
    JSON.stringify([history.state, sessionStorage, localStorage, location.href]))), false)
})

test('invalid and missing links never show password inputs', async (t) => {
  const { page } = await shop(t)
  for (const suffix of ['', '#token=expired']) {
    await page.goto('/reset-password' + suffix)
    await page.getByRole('link', { name: 'Request a new link' }).waitFor()
    assert.equal(await page.locator('input').count(), 0)
    await page.getByRole('link', { name: 'Request a new link' }).click()
    await page.waitForURL('**/forgot-password')
  }
})

test('home shows products while reviews load and keeps ratings if one request fails', async (t) => {
  let release
  const pending = new Promise((resolve) => {
    release = resolve
  })
  const requests = []
  const { page } = await shop(t, {
    width: 1440,
    review: async (path, send) => {
      requests.push(path)
      await pending
      return path.endsWith('/2')
        ? send({}, 503)
        : send({
            averageRating: 5,
            reviews: pageOf([{ reviewId: 1, rating: 5, comment: 'Delivered on time', fullName: 'Buyer' }]),
          })
    },
  })
  await page.goto('/')
  try {
    await page.getByRole('heading', { name: 'Cow Milk' }).waitFor()
    await page.getByRole('heading', { name: 'Buffalo Milk' }).waitFor()
  } finally {
    release()
  }
  await page.getByText(/Delivered on time/).waitFor()
  assert.equal(await page.locator('.picks .stars').innerText(), '5.0')
  assert.deepEqual(requests.sort(), ['/api/reviews/product/1', '/api/reviews/product/2'])
})

test('the shop displays all ten demo products with loaded photos and enabled cart buttons', async (t) => {
  const names = ['Cow Milk', 'Buffalo Milk', 'Organic A2 Milk', 'Toned Milk', 'Curd',
    'Ghee', 'Paneer', 'Butter', 'Cheese', 'Buttermilk']
  const catalog = names.map((productName, i) => ({
    ...milk, productId: i + 1, productName,
    category: categories.find(c => c.categoryName === productName) || categories[0],
    imageUrl: '/images/' + productName.toLowerCase().replaceAll(' ', '-') + '.webp',
  }))
  const { page } = await shop(t, { width: 1280, catalog })
  await page.goto('/products')
  const cards = page.locator('.product-card')
  await cards.nth(9).waitFor()
  assert.deepEqual(await cards.locator('h3').allTextContents(), names)
  for (const [i, item] of catalog.entries()) {
    const img = cards.nth(i).getByRole('img', { name: item.productName, exact: true })
    await img.scrollIntoViewIfNeeded()
    await img.evaluate(node => node.decode())
    assert.equal(await img.getAttribute('src'), item.imageUrl)
    assert.equal(await cards.nth(i).getByLabel('Add ' + item.productName + ' to cart').isEnabled(), true)
  }
})

test('mobile search, category, price and sort survive a product visit and reload', async (t) => {
  const { page } = await shop(t, { width: 320 })
  await page.goto('/products')
  await page.getByRole('button', { name: 'Milk', exact: true }).click()
  await page.getByRole('searchbox').pressSequentially('milk')
  await page.getByLabel('Sort products').selectOption('desc')
  await page.getByRole('button', { name: 'Filters' }).click()
  await page.getByLabel('Minimum price').fill('70')
  await page.getByLabel('Maximum price').fill('65')
  await page.getByText(/cannot exceed/).waitFor()
  await page.getByLabel('Minimum price').fill('60')
  await page.getByLabel('In stock only').check()
  await page.locator('.product-card').nth(1).waitFor({ state: 'detached' })
  await page.getByRole('heading', { name: 'Buffalo Milk' }).click()
  await page.getByRole('link', { name: 'Back to results' }).click()
  await page.getByRole('searchbox').waitFor()
  await page.reload()
  await page.getByRole('heading', { name: 'Buffalo Milk' }).waitFor()
  assert.equal(await page.getByRole('searchbox').inputValue(), 'milk')
  assert.equal(await page.getByLabel('Sort products').inputValue(), 'desc')
  assert.equal(await page.locator('.product-card').count(), 1)
  assert.equal(
    await page.getByRole('button', { name: 'Milk', exact: true }).getAttribute('aria-pressed'),
    'true',
  )
  assert.equal(new URL(page.url()).searchParams.get('stock'), '1')
  assert.equal(await page.evaluate(() => document.body.scrollWidth), 320)
})

test('registration preserves the selected cart item until the first sign-in', async (t) => {
  const { page, writes } = await shop(t)
  await page.goto('/products')
  const card = page.locator('.product-card').first()
  await card.getByLabel('Increase quantity').click()
  await card.getByLabel('Add Cow Milk to cart').click()
  await page.getByRole('link', { name: 'Create an account' }).click()
  const details = {
    fullName: 'Test Buyer',
    mobileNumber: '9890112345',
    email: 'customer@example.test',
    password: 'SamplePassword1',
    confirmPassword: 'SamplePassword1',
  }
  for (const [field, value] of Object.entries(details))
    await page.locator('input[name=' + field + ']').fill(value)
  await page.getByRole('button', { name: 'Create account' }).click()
  await page.getByRole('heading', { name: 'Welcome back' }).waitFor()
  assert.equal(await page.locator('input[name=email]').inputValue(), details.email)
  await login(page)
  await page.getByText('2 items in your cart').waitFor()
  assert.equal(new URL(page.url()).pathname, '/cart')
  assert.deepEqual(
    writes.map((w) => w.key),
    ['POST /api/auth/register', 'POST /api/auth/login', 'POST /api/cart/add'],
  )
})

test('a protected order history link returns to orders after sign-in', async (t) => {
  const { page } = await shop(t)
  await page.goto('/orders')
  await login(page)
  await page.getByText('No orders yet').waitFor()
  assert.equal(new URL(page.url()).pathname, '/orders')
})

test('Buy Now carries quantity through login once, even after refreshing checkout', async (t) => {
  const { page, writes } = await shop(t)
  await page.goto('/products/1')
  await page.locator('.detail-info').getByLabel('Increase quantity').click()
  await page.getByRole('button', { name: 'Buy Now' }).click()
  await page.getByText(/2 × Cow Milk/).waitFor()
  await login(page)
  await page.getByText('Cow Milk × 2').waitFor()
  await page.reload()
  await page.getByText('Cow Milk × 2').waitFor()
  assert.equal(new URL(page.url()).pathname, '/checkout')
  assert.deepEqual(
    writes.filter((w) => w.key.endsWith('/cart/add')).map((w) => w.body),
    [{ productId: 1, quantity: 2 }],
  )
})

test('a failed add returns to the item and leaves checkout closed', async (t) => {
  const { page } = await shop(t, { failAdd: true })
  await page.goto('/products/1')
  await page.getByRole('button', { name: 'Buy Now' }).click()
  await login(page)
  await page.getByText('This product just sold out.').waitFor()
  await page.getByRole('heading', { name: 'Cow Milk' }).waitFor()
  assert.equal(new URL(page.url()).pathname, '/products/1')
})

test('a guest can save a favourite without a second click', async (t) => {
  const { page, writes } = await shop(t)
  await page.goto('/products')
  await page.getByLabel('Add to wishlist: Cow Milk').click()
  await login(page)
  await page.getByLabel('Remove from wishlist: Cow Milk').waitFor()
  assert.equal(new URL(page.url()).pathname, '/wishlist')
  assert.equal(writes.filter((w) => w.key.endsWith('/wishlist/1')).length, 1)
})

test('a guest schedule survives login without starting a subscription', async (t) => {
  const { page, writes } = await shop(t)
  await page.goto('/subscriptions')
  await page.getByLabel('Milk product').selectOption('2')
  await page.getByLabel(/Quantity/).fill('3')
  await page.getByRole('button', { name: /Custom/ }).click()
  await page.getByRole('button', { name: 'Mon', exact: true }).click()
  await page.getByText(/Evening ·/).click()
  await page.getByRole('link', { name: 'Sign in to subscribe' }).click()
  await login(page)
  await page.getByRole('button', { name: 'Start subscription' }).waitFor()
  assert.equal(await page.getByLabel('Milk product').inputValue(), '2')
  assert.equal(await page.getByLabel(/Quantity/).inputValue(), '3')
  assert.equal(
    await page.getByRole('button', { name: 'Mon', exact: true }).getAttribute('aria-pressed'),
    'true',
  )
  assert.equal(await page.getByLabel(/Evening/).isChecked(), true)
  assert.deepEqual(
    writes.map((w) => w.key),
    ['POST /api/auth/login'],
  )
})
