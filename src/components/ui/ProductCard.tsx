import { Button } from '../common/Button'
import { StarRating } from '../common/StarRating'

export interface ProductCardProps {
  /** Product image URL */
  image: string
  /** Product image alt text */
  imageAlt: string
  /** Product title */
  title: string
  /** Product description (truncated in display) */
  description: string
  /** Price in cents (e.g., 2999 = $29.99) or as formatted string */
  price: number | string
  /** Rating value 0–5 (can be decimal, e.g., 4.5) */
  rating: number
  /** Number of reviews (optional, for "123 reviews" text) */
  reviewCount?: number
  /** Callback when Add to Cart is clicked */
  onAddToCart?: () => void
  /** Whether Add to Cart is in loading state */
  isAddToCartLoading?: boolean
  /** Whether product is out of stock */
  outOfStock?: boolean
}

function formatPrice(price: number | string): string {
  if (typeof price === 'string') return price
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price / 100)
}

export function ProductCard({
  image,
  imageAlt,
  title,
  description,
  price,
  rating,
  reviewCount,
  onAddToCart,
  isAddToCartLoading = false,
  outOfStock = false,
}: ProductCardProps) {
  return (
    <article
      className="group flex flex-col bg-white dark:bg-gray-900 rounded-xl shadow-md dark:shadow-gray-950/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-gray-900/10 dark:hover:shadow-gray-950/70 hover:-translate-y-1 focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2 focus-within:ring-offset-white dark:focus-within:ring-offset-gray-900 focus-within:outline-none"
      aria-label={`${title}, ${formatPrice(price)}`}
    >
      <div className="relative aspect-square overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={image}
          alt={imageAlt}
          className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
          width={400}
          height={400}
          loading="lazy"
        />
        {outOfStock && (
          <div
            className="absolute inset-0 flex items-center justify-center bg-gray-900/60 backdrop-blur-sm"
            aria-hidden
          >
            <span className="rounded-full bg-gray-800 px-4 py-2 text-sm font-medium text-white">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">
          {title}
        </h2>

        <StarRating rating={rating} reviewCount={reviewCount} />

        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 line-clamp-3 flex-1">
          {description}
        </p>

        <div className="mt-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <span className="text-xl font-bold text-gray-900 dark:text-white tabular-nums">
            {formatPrice(price)}
          </span>
          <Button
            onClick={onAddToCart}
            disabled={outOfStock || isAddToCartLoading}
            variant="primary"
            className="w-full sm:w-auto min-h-[44px] transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] disabled:hover:scale-100 disabled:active:scale-100"
            aria-label={outOfStock ? 'Out of stock' : isAddToCartLoading ? 'Adding to cart...' : `Add ${title} to cart`}
            aria-busy={isAddToCartLoading}
          >
            {isAddToCartLoading ? (
              <span className="flex items-center justify-center gap-2" aria-live="polite">
                <LoadingSpinner aria-hidden />
                Adding...
              </span>
            ) : outOfStock ? (
              'Out of Stock'
            ) : (
              'Add to Cart'
            )}
          </Button>
        </div>
      </div>
    </article>
  )
}

function LoadingSpinner({ 'aria-hidden': ariaHidden }: { 'aria-hidden'?: boolean }) {
  return (
    <span
      aria-hidden={ariaHidden}
      className="inline-block size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
    />
  )
}
