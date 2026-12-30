import { test } from 'node:test'
import assert from 'node:assert/strict'
import { firstDelivery, slotAvailable, label, exactMoney } from '../src/utils/format.js'

test('delivery slots close at 06:00 and 17:00 IST independent of browser timezone', () => {
  const date = '2026-12-31'
  assert.equal(slotAvailable(date, 'MORNING', Date.parse(date + 'T00:29:59Z')), true)
  assert.deepEqual(firstDelivery(Date.parse(date + 'T00:30:00Z')), { date, slot: 'EVENING' })
  assert.deepEqual(firstDelivery(Date.parse(date + 'T11:30:00Z')), { date: '2027-01-01', slot: 'MORNING' })
  assert.equal(slotAvailable(date, 'EVENING', Date.parse(date + 'T11:30:00Z')), false)
})
test('review labels and paise remain exact', () => {
  assert.equal(label('RAZORPAY_LINK'), 'Online Payment via Razorpay.me')
  assert.equal(label('CASH_ON_DELIVERY'), 'Cash On Delivery')
  assert.equal(exactMoney(52), '₹52.00')
  assert.equal(exactMoney(52.09), '₹52.09')
})
