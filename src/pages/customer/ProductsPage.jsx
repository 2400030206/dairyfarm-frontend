import { startTransition, useEffect, useOptimistic, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { useRemote, useDebounce } from '../../hooks/useRemote'
import { products, categories } from '../../services/productService'
import { Grid } from '../../components/ProductCard'
import { Empty, Field, PageTitle, Pagination, Result, ErrorText, Retry } from '../../components/UI'
import { pageSize, sortCategories } from '../../utils/format'

export default function ProductsPage() {
  const [url, setUrl] = useSearchParams()
  // Keep typed values visible while the router transitions to the new query.
  const [query, setQuery] = useOptimistic(url)
  const [filters, show] = useState(false)
  const chips = useRef(null)
  const name = query.get('q') || ''
  const min = query.get('min') || '',
    max = query.get('max') || ''
  const active = query.get('stock') === '1'
  const filterCount = [min, max, active].filter(Boolean).length
  const category = query.get('category') || ''
  const sort = ['asc', 'desc'].includes(query.get('sort')) ? query.get('sort') : 'featured'
  const search = useDebounce(name.trim()),
    low = useDebounce(min),
    high = useDebounce(max)
  const list = useRemote(categories)
  const invalid = [low, high].some((v) => !Number.isFinite(+v) || +v < 0)
    ? 'Enter prices of zero or more.'
    : high !== '' && +low > +high
      ? 'Minimum price cannot exceed the maximum.'
      : ''
  const result = useRemote(
    () =>
      products({
        name: search,
        categoryId: category || undefined,
        minPrice: low || undefined,
        maxPrice: high || undefined,
        available: active,
      }),
    [search, category, low, high, active],
    !invalid,
  )

  function update(changes) {
    const next = new URLSearchParams(query)
    next.delete('page')
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    startTransition(() => {
      setQuery(next)
      setUrl(next, { replace: true })
    })
  }
  function reset() {
    setUrl({}, { replace: true })
  }
  useEffect(() => {
    const row = chips.current
    const selected = row.querySelector('[aria-pressed=true]')
    if (selected && row.scrollWidth > row.clientWidth) {
      row.scrollLeft = selected.offsetLeft - row.offsetLeft - (row.clientWidth - selected.offsetWidth) / 2
    }
  }, [category, list.data])

  const rows = [...(result.data || [])].sort((a, b) =>
    sort === 'featured' ? a.productId - b.productId : sort === 'asc' ? a.price - b.price : b.price - a.price,
  )
  const pages = Math.ceil(rows.length / pageSize)
  const page = Math.max(0, Math.min((parseInt(query.get('page'), 10) || 1) - 1, pages - 1))
  return (
    <>
      <PageTitle title="Our dairy shop" subtitle="Choose your favourites for your next delivery." />
      <div className="catalog-bar">
        <label className="search-box">
          <Search />
          <input
            type="search"
            aria-label="Search by name"
            value={name}
            placeholder="Search milk, ghee, paneer…"
            onChange={(e) => update({ q: e.target.value })}
          />
        </label>
        <button
          className={'btn outline ' + (filters ? 'on' : '')}
          onClick={() => show(!filters)}
          aria-expanded={filters}
        >
          <SlidersHorizontal />
          Filters{filterCount > 0 && <span className="filter-count">{filterCount}</span>}
        </button>
        <select
          value={sort}
          aria-label="Sort products"
          onChange={(e) => update({ sort: e.target.value === 'featured' ? '' : e.target.value })}
        >
          <option value="featured">Featured</option>
          <option value="asc">Price low to high</option>
          <option value="desc">Price high to low</option>
        </select>
      </div>
      {filters && (
        <div className="panel actions filters">
          <Field
            label="Minimum price (₹)"
            type="number"
            min="0"
            step="0.01"
            value={min}
            onChange={(e) => update({ min: e.target.value })}
          />
          <Field
            label="Maximum price (₹)"
            type="number"
            min="0"
            step="0.01"
            value={max}
            onChange={(e) => update({ max: e.target.value })}
          />
          <label className="check">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => update({ stock: e.target.checked ? '1' : '' })}
            />
            In stock only
          </label>
          <button className="text-link" onClick={reset}>
            <X />
            Reset
          </button>
        </div>
      )}
      <div className="chips catalog-chips" role="group" aria-label="Categories" ref={chips}>
        <button aria-pressed={!category} onClick={() => update({ category: '' })}>
          All products
        </button>
        {sortCategories(list.data || []).map((c) => (
          <button
            key={c.categoryId}
            aria-pressed={String(c.categoryId) === category}
            onClick={() => update({ category: c.categoryId })}
          >
            {c.categoryName}
          </button>
        ))}
      </div>
      {list.error && <Retry message="Couldn’t load categories." retry={list.refresh} />}
      {invalid ? (
        <ErrorText>{invalid}</ErrorText>
      ) : (
        <div className="catalog-results" aria-busy={result.loading && !!result.data}>
          <Result query={result}>
            {() =>
              rows.length ? (
                <>
                  <Grid items={rows.slice(page * pageSize, (page + 1) * pageSize)} />
                  <Pagination
                    page={page}
                    pages={pages}
                    onChange={(p) => {
                      update({ page: p ? p + 1 : '' })
                      window.scrollTo(0, 0)
                    }}
                  />
                </>
              ) : (
                <Empty title="No matching products" detail="Try another category or a wider price range.">
                  <button className="btn outline" onClick={reset}>
                    Clear filters
                  </button>
                </Empty>
              )
            }
          </Result>
        </div>
      )}
    </>
  )
}
