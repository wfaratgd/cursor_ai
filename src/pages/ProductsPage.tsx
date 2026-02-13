import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components'

const ITEMS_PER_PAGE = 6

export interface Product {
  id: string
  image: string
  imageAlt: string
  title: string
  description: string
  price: number
  rating: number
  reviewCount: number
  category: string
}

export const PRODUCTS: Product[] = [
  { id: '1', image: 'https://images.unsplash.com/photo-1598331668826-20cecc596b86?w=400&h=400&fit=crop', imageAlt: 'Wireless Bluetooth earbuds', title: 'Wireless Bluetooth Earbuds Pro', description: 'Premium noise-canceling earbuds.', price: 8999, rating: 4.7, reviewCount: 2847, category: 'electronics' },
  { id: '2', image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop', imageAlt: 'Adjustable laptop stand', title: 'Aluminum Laptop Stand', description: 'Ergonomic stand elevates your laptop.', price: 4999, rating: 4.5, reviewCount: 892, category: 'electronics' },
  { id: '3', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop', imageAlt: 'Running shoes', title: 'Performance Running Shoes', description: 'Lightweight mesh upper.', price: 12999, rating: 4.8, reviewCount: 1532, category: 'apparel' },
  { id: '4', image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=400&fit=crop', imageAlt: 'Pour-over coffee maker', title: 'Artisan Pour-Over Coffee Maker', description: 'Craft the perfect cup.', price: 3499, rating: 4.6, reviewCount: 421, category: 'home' },
  { id: '5', image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop', imageAlt: 'Leather backpack', title: 'Premium Leather Backpack', description: 'Handcrafted full-grain leather.', price: 19999, rating: 4.9, reviewCount: 312, category: 'apparel' },
  { id: '6', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop', imageAlt: 'Minimalist watch', title: 'Minimalist Analog Watch', description: 'Slim stainless steel case.', price: 15999, rating: 4.4, reviewCount: 1876, category: 'apparel' },
  { id: '7', image: 'https://images.unsplash.com/photo-1585386959984-a9155227f093?w=400&h=400&fit=crop', imageAlt: 'Desk lamp', title: 'LED Desk Lamp with Wireless Charger', description: 'Adjustable brightness.', price: 6999, rating: 4.3, reviewCount: 534, category: 'home' },
  { id: '8', image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop', imageAlt: 'Mechanical keyboard', title: 'Mechanical Gaming Keyboard', description: 'RGB backlit with Cherry MX switches.', price: 14999, rating: 4.7, reviewCount: 2103, category: 'electronics' },
  { id: '9', image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop', imageAlt: 'Water bottle', title: 'Insulated Stainless Steel Water Bottle', description: 'Keeps drinks cold 24hrs.', price: 3999, rating: 4.5, reviewCount: 4521, category: 'home' },
]

const CATEGORIES = [
  { value: 'all', label: 'All categories' },
  { value: 'electronics', label: 'Electronics' },
  { value: 'apparel', label: 'Apparel' },
  { value: 'home', label: 'Home & Garden' },
]

const SORT_OPTIONS = [
  { value: 'relevant', label: 'Most relevant' },
  { value: 'price-asc', label: 'Price: Low to high' },
  { value: 'price-desc', label: 'Price: High to low' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'name', label: 'Name A-Z' },
]

type SortValue = (typeof SORT_OPTIONS)[number]['value']

function filterAndSortProducts(
  products: Product[],
  searchQuery: string,
  category: string,
  minPrice: number,
  maxPrice: number,
  sort: SortValue
): Product[] {
  let result = products

  if (searchQuery.trim()) {
    const q = searchQuery.trim().toLowerCase()
    result = result.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.imageAlt.toLowerCase().includes(q)
    )
  }

  if (category !== 'all') {
    result = result.filter((p) => p.category === category)
  }

  result = result.filter((p) => p.price >= minPrice && p.price <= maxPrice)

  switch (sort) {
    case 'price-asc':
      result = [...result].sort((a, b) => a.price - b.price)
      break
    case 'price-desc':
      result = [...result].sort((a, b) => b.price - a.price)
      break
    case 'rating':
      result = [...result].sort((a, b) => b.rating - a.rating)
      break
    case 'name':
      result = [...result].sort((a, b) => a.title.localeCompare(b.title))
      break
  }

  return result
}

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') ?? ''
  const category = searchParams.get('category') ?? 'all'
  const sort = (searchParams.get('sort') ?? 'relevant') as SortValue
  const page = Math.max(1, parseInt(searchParams.get('page') ?? '1', 10))

  const minPriceParam = searchParams.get('minPrice')
  const maxPriceParam = searchParams.get('maxPrice')
  const minPriceDollars = minPriceParam ? parseFloat(minPriceParam) : 0
  const maxPriceDollars = maxPriceParam ? parseFloat(maxPriceParam) : 500
  const minPriceCents = Math.round(minPriceDollars * 100)
  const maxPriceCents = Math.round(maxPriceDollars * 100)

  const hasError = searchParams.get('error') === '1'

  const [localSearch, setLocalSearch] = useState(searchQuery)
  const [localMinPrice, setLocalMinPrice] = useState(
    minPriceParam ? Number(minPriceParam).toFixed(2) : '0.00'
  )
  const [localMaxPrice, setLocalMaxPrice] = useState(
    maxPriceParam ? Number(maxPriceParam).toFixed(2) : '500.00'
  )

  useEffect(() => {
    setLocalSearch(searchQuery)
  }, [searchQuery])

  useEffect(() => {
    setLocalMinPrice(minPriceParam ? Number(minPriceParam).toFixed(2) : '0.00')
    setLocalMaxPrice(maxPriceParam ? Number(maxPriceParam).toFixed(2) : '500.00')
  }, [minPriceParam, maxPriceParam])
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set())

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(
        PRODUCTS,
        searchQuery,
        category,
        minPriceCents,
        maxPriceCents,
        sort
      ),
    [searchQuery, category, minPriceCents, maxPriceCents, sort]
  )

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  const currentPage = Math.min(page, totalPages || 1)
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  )

  const updateParams = (updates: Record<string, string | number>) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(updates).forEach(([k, v]) => {
      if (v === '' || v === 'all' || v === 'relevant' || (k === 'page' && v === 1)) {
        next.delete(k)
      } else if (k === 'minPrice' || k === 'maxPrice') {
        next.set(k, Number(v).toFixed(2))
      } else {
        next.set(k, String(v))
      }
    })
    setSearchParams(next)
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    updateParams({ q: localSearch.trim(), page: 1 })
  }

  const handleApplyFilters = () => {
    const min = parseFloat(localMinPrice) || 0
    const max = parseFloat(localMaxPrice) || 500
    updateParams({ minPrice: min, maxPrice: max, page: 1 })
  }

  const handleAddToCart = (id: string, title: string) => () => {
    setLoadingIds((prev) => new Set(prev).add(id))
    setTimeout(() => {
      setLoadingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
      alert(`Added "${title}" to cart!`)
    }, 800)
  }

  return (
    <div className="py-8 px-4 sm:px-6" data-testid="product-search-page">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Products
        </h1>

        {/* Error state */}
        {hasError && (
          <div
            data-testid="search-error"
            className="mb-6 rounded-lg border border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-900/20 p-4"
          >
            <p className="text-sm font-medium text-red-800 dark:text-red-400">
              Something went wrong. Please try again.
            </p>
            <button
              type="button"
              onClick={() => {
                const next = new URLSearchParams(searchParams)
                next.delete('error')
                setSearchParams(next)
              }}
              className="mt-2 text-sm text-red-600 dark:text-red-400 underline"
              data-testid="dismiss-error"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Search & Filters */}
        <div
          className="mb-8 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 shadow-sm dark:shadow-none"
          data-testid="search-filters"
        >
          <form onSubmit={handleSearch} className="mb-4">
            <div className="flex gap-2">
              <input
                type="search"
                data-testid="search-input"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search products..."
                className="flex-1 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 py-2.5 text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                aria-label="Search products"
              />
              <button
                type="submit"
                data-testid="search-button"
                className="rounded-lg bg-blue-600 px-4 py-2.5 font-medium text-white hover:bg-blue-700"
              >
                Search
              </button>
            </div>
          </form>

          <div className="flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                id="category-filter"
                data-testid="category-filter"
                value={category}
                onChange={(e) => updateParams({ category: e.target.value, page: 1 })}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Price range
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  data-testid="price-min"
                  min={0}
                  step={0.01}
                  value={localMinPrice}
                  onChange={(e) => setLocalMinPrice(e.target.value)}
                  placeholder="0.00"
                  className="w-24 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white tabular-nums"
                />
                <span className="text-gray-500">-</span>
                <input
                  type="number"
                  data-testid="price-max"
                  min={0}
                  step={0.01}
                  value={localMaxPrice}
                  onChange={(e) => setLocalMaxPrice(e.target.value)}
                  placeholder="500.00"
                  className="w-24 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white tabular-nums"
                />
                <button
                  type="button"
                  data-testid="apply-filters"
                  onClick={handleApplyFilters}
                  className="rounded-lg bg-gray-200 dark:bg-gray-700 px-3 py-2 text-sm font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-300 dark:hover:bg-gray-600"
                >
                  Apply
                </button>
              </div>
            </div>

            <div>
              <label htmlFor="sort-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Sort by
              </label>
              <select
                id="sort-select"
                data-testid="sort-select"
                value={sort}
                onChange={(e) => updateParams({ sort: e.target.value as SortValue, page: 1 })}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Results summary */}
        <p className="mb-4 text-sm text-gray-600 dark:text-gray-400" data-testid="results-summary">
          {searchQuery
            ? `Found ${filteredProducts.length} result${filteredProducts.length !== 1 ? 's' : ''} for "${searchQuery}"`
            : `${filteredProducts.length} products`}
        </p>

        {/* Empty results */}
        {filteredProducts.length === 0 ? (
          <div data-testid="empty-results" className="py-16 text-center">
            <p className="text-lg text-gray-600 dark:text-gray-400">
              No products match your filters
            </p>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Try adjusting your search or filters
            </p>
          </div>
        ) : (
          <>
            {/* Product grid */}
            <div
              data-testid="product-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-8"
            >
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  image={product.image}
                  imageAlt={product.imageAlt}
                  title={product.title}
                  description={product.description}
                  price={product.price}
                  rating={product.rating}
                  reviewCount={product.reviewCount}
                  onAddToCart={handleAddToCart(product.id, product.title)}
                  isAddToCartLoading={loadingIds.has(product.id)}
                  outOfStock={product.id === '7'}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav
                data-testid="pagination"
                aria-label="Pagination"
                className="flex items-center justify-center gap-2"
              >
                <button
                  type="button"
                  data-testid="pagination-prev"
                  onClick={() => updateParams({ page: currentPage - 1 })}
                  disabled={currentPage <= 1}
                  className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400" data-testid="pagination-info">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  data-testid="pagination-next"
                  onClick={() => updateParams({ page: currentPage + 1 })}
                  disabled={currentPage >= totalPages}
                  className="rounded-lg border border-gray-300 dark:border-gray-600 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  Next
                </button>
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  )
}
