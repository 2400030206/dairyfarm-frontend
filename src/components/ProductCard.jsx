import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Heart, Plus, Star, Check } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCart } from '../context/CartContext'
import { available, money } from '../utils/format'
import { Photo, Quantity } from './UI'
import { useRemote } from '../hooks/useRemote'
import { ratings } from '../services/productService'

export function Favourite({ product }) {
  const { saved, busy, toggle } = useCart()
  const active = saved.some((p) => p.productId === product.productId)
  return (
    <button
      className={'icon favourite ' + (active ? 'selected' : '')}
      aria-pressed={active}
      disabled={busy}
      aria-label={(active ? 'Remove from wishlist: ' : 'Add to wishlist: ') + product.productName}
      onClick={() => toggle(product)}
    >
      <Heart fill={active ? 'currentColor' : 'none'} />
    </button>
  )
}
export default function ProductCard({ product: p, reviews }) {
  const [qty, setQty] = useState(1)
  const { busy, add } = useCart()
  const { pathname, search, state: previous } = useLocation()
  const catalog = pathname === '/products' ? search : previous?.catalog
  const state = catalog ? { catalog } : null
  const inStock = available(p)
  const to = '/products/' + p.productId
  // A parent supplying reviews owns the request, including while its data is null.
  const review = useRemote(() => ratings(p.productId), [p.productId], reviews === undefined)
  const score = reviews?.find((r) => r.productId === p.productId)?.averageRating ?? review.data?.averageRating
  return (
    <motion.article
      className={'product-card ' + (!inStock ? 'sold' : '')}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="product-img">
        <Link to={to} state={state}>
          <Photo product={p} />
        </Link>
        <Favourite product={p} />
        {!inStock && <span className="out-label">Out of Stock</span>}
      </div>
      <div className="card-info">
        <div className="split meta">
          <span>{p.category.categoryName}</span>
          {score > 0 ? (
            <span className="stars">
              <Star size={15} fill="currentColor" />
              {score.toFixed(1)}
            </span>
          ) : inStock ? (
            <span className="stock-label">
              <Check />
              In stock
            </span>
          ) : null}
        </div>
        <h3>
          <Link to={to} state={state}>
            {p.productName}
          </Link>
        </h3>
        <div className="price">
          {money(p.price)} <small>/ 1 {p.unit}</small>
        </div>
        <div className="split product-actions">
          <Quantity max={p.stockQuantity} value={qty} disabled={!inStock || busy} onChange={setQty} />
          <button
            className="btn small"
            aria-label={'Add ' + p.productName + ' to cart'}
            disabled={!inStock || busy}
            onClick={() => add(p, qty)}
          >
            <Plus />
            Add<span> to cart</span>
          </button>
        </div>
      </div>
    </motion.article>
  )
}
export function Grid({ items, reviews }) {
  return (
    <div className="products-grid">
      {items.map((p) => (
        <ProductCard key={p.productId} product={p} reviews={reviews} />
      ))}
    </div>
  )
}
