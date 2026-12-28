import { test } from 'node:test'
import assert from 'node:assert/strict'
import { available, countDates, offsetDate, sortCategories, productImage } from '../src/utils/format.js'
import { reportData } from '../src/utils/reports.js'

test('category tiles and filters share the same order without mutating API data', () => {
  const categories = ['Snacks', 'Ghee', 'Milk', 'Cream', 'Curd'].map((categoryName) => ({ categoryName }))
  assert.deepEqual(
    sortCategories(categories).map((c) => c.categoryName),
    ['Milk', 'Curd', 'Ghee', 'Cream', 'Snacks'],
  )
  assert.equal(categories[0].categoryName, 'Snacks')
})

test('an unfamiliar product falls back to its category and honours a supplied photo', () => {
  const product = { productName: 'Fresh cheese block', category: { categoryName: 'Cheese' } }
  assert.equal(productImage(product), '/images/cheese.webp')
  product.imageUrl = 'https://images.example.com/cheese.webp'
  assert.equal(productImage(product), product.imageUrl)
})

test('a bundled product photo survives renaming and stays inside the image directory', () => {
  const product = { productName: 'Farm special', imageUrl: '/images/organic-a2-milk.webp' }
  assert.equal(productImage(product), product.imageUrl)
  for (const imageUrl of ['//other.example/photo', '/images/../other.webp', '/images/milk.svg']) {
    assert.equal(productImage({ ...product, imageUrl }), '/images/dairy.webp')
  }
})

test('purchases need both available stock and an enabled product', () => {
  assert.equal(available({ available: true, stockQuantity: 0 }), false)
  assert.equal(available({ available: false, stockQuantity: 1 }), false)
  assert.equal(available({ available: true, stockQuantity: 1 }), true)
})

test('scheduled deliveries include both endpoints and work over leap day', () => {
  const first = '2024-02-28'
  assert.equal(offsetDate(first, 1), '2024-02-29')
  const last = offsetDate(first, 14)
  assert.equal(countDates(first, last, 'DAILY'), 15)
  assert.equal(countDates(first, last, 'ALTERNATE_DAY'), 8)
  assert.equal(countDates(first, last, 'WEEKLY'), 3)
  assert.equal(countDates(first, last, 'CUSTOM', ['WEDNESDAY', 'SUNDAY']), 5)
  assert.equal(countDates(first, first, 'CUSTOM', ['THURSDAY']), 0)
  assert.equal(countDates(last, first, 'DAILY'), 0)
})

test('sales charts use successful payments through the selected day in India', () => {
  const paid = { status: 'SUCCESS', amount: 104, paidAt: '2026-12-16T18:30:00Z' }
  const tx = [
    paid,
    { ...paid, status: 'REFUNDED' },
    { ...paid, status: 'PENDING' },
    { ...paid, paidAt: '2026-12-16T18:29:59Z', amount: 52 },
    { ...paid, paidAt: '2026-12-17T18:30:00Z' },
  ]
  const report = reportData([], tx, [], '2026-12-17')
  assert.deepEqual(
    report.daily.map((day) => day.value),
    [0, 0, 0, 0, 0, 52, 104],
  )
  assert.equal(report.monthly.at(-1).value, 156)
})
