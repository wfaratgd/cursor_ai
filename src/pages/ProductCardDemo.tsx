import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components'

interface DemoProduct {
  id: string
  image: string
  imageAlt: string
  title: string
  description: string
  price: number
  rating: number
  reviewCount: number
}

const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: '1',
    image: 'https://images.unsplash.com/photo-1598331668826-20cecc596b86?w=400&h=400&fit=crop',
    imageAlt: 'Wireless Bluetooth earbuds',
    title: 'Wireless Bluetooth Earbuds Pro',
    description: 'Premium noise-canceling earbuds with 30hr battery life. Crystal clear sound and comfortable fit for all-day wear.',
    price: 8999,
    rating: 4.7,
    reviewCount: 2847,
  },
  {
    id: '2',
    image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop',
    imageAlt: 'Adjustable laptop stand',
    title: 'Aluminum Laptop Stand',
    description: 'Ergonomic stand elevates your laptop to reduce neck strain. Sturdy aluminum construction with non-slip rubber pads.',
    price: 4999,
    rating: 4.5,
    reviewCount: 892,
  },
  {
    id: '3',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
    imageAlt: 'Running shoes',
    title: 'Performance Running Shoes',
    description: 'Lightweight mesh upper with responsive cushioning. Designed for runners who demand speed and comfort mile after mile.',
    price: 12999,
    rating: 4.8,
    reviewCount: 1532,
  },
  {
    id: '4',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?w=400&h=400&fit=crop',
    imageAlt: 'Pour-over coffee maker',
    title: 'Artisan Pour-Over Coffee Maker',
    description: 'Craft the perfect cup with our ceramic dripper. Includes reusable metal filter and brewing guide for beginners.',
    price: 3499,
    rating: 4.6,
    reviewCount: 421,
  },
  {
    id: '5',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop',
    imageAlt: 'Leather backpack',
    title: 'Premium Leather Backpack',
    description: 'Handcrafted full-grain leather with padded laptop compartment. Timeless design that gets better with age.',
    price: 19999,
    rating: 4.9,
    reviewCount: 312,
  },
  {
    id: '6',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
    imageAlt: 'Minimalist watch',
    title: 'Minimalist Analog Watch',
    description: 'Slim stainless steel case with Japanese quartz movement. Water-resistant to 50m. Available in silver and black.',
    price: 15999,
    rating: 4.4,
    reviewCount: 1876,
  },
  {
    id: '7',
    image: 'https://images.unsplash.com/photo-1585386959984-a9155227f093?w=400&h=400&fit=crop',
    imageAlt: 'Desk lamp',
    title: 'LED Desk Lamp with Wireless Charger',
    description: 'Adjustable brightness and color temperature. Built-in Qi wireless charging pad. USB port for additional devices.',
    price: 6999,
    rating: 4.3,
    reviewCount: 534,
  },
  {
    id: '8',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop',
    imageAlt: 'Mechanical keyboard',
    title: 'Mechanical Gaming Keyboard',
    description: 'RGB backlit with Cherry MX switches. Full N-key rollover and dedicated media keys. Aluminum frame construction.',
    price: 14999,
    rating: 4.7,
    reviewCount: 2103,
  },
  {
    id: '9',
    image: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&h=400&fit=crop',
    imageAlt: 'Water bottle',
    title: 'Insulated Stainless Steel Water Bottle',
    description: 'Keeps drinks cold 24hrs, hot 12hrs. BPA-free, leak-proof lid. Eco-friendly alternative to single-use plastics.',
    price: 3999,
    rating: 4.5,
    reviewCount: 4521,
  },
]

function filterProducts(products: DemoProduct[], query: string) {
  if (!query.trim()) return products
  const q = query.trim().toLowerCase()
  return products.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.imageAlt.toLowerCase().includes(q)
  )
}

export function ProductCardDemo() {
  const [searchParams] = useSearchParams()
  const searchQuery = searchParams.get('q') ?? ''
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set())

  const filteredProducts = useMemo(
    () => filterProducts(DEMO_PRODUCTS, searchQuery),
    [searchQuery]
  )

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
    <div className="py-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto">
          <header className="text-center mb-12">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Product Showcase
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            {searchQuery
              ? `Found ${filteredProducts.length} result${filteredProducts.length !== 1 ? 's' : ''} for "${searchQuery}"`
              : 'Browse our bestsellers — click Add to Cart to try the interaction'}
          </p>
        </header>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => (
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
        ) : (
          <div className="text-center py-16">
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No products match &quot;{searchQuery}&quot;
            </p>
            <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
              Try searching for earbuds, laptop, shoes, coffee, backpack, watch, lamp, keyboard, or water bottle
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
