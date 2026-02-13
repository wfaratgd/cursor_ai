export interface StarRatingProps {
  /** Rating value 0–5 (can be decimal, e.g., 4.5) */
  rating: number
  /** Number of reviews (optional, for "(123)" text) */
  reviewCount?: number
}

export function StarRating({ rating, reviewCount }: StarRatingProps) {
  const stars = Array.from({ length: 5 }, (_, i) => i + 1)
  const clampedRating = Math.min(5, Math.max(0, rating))
  const fullStars = Math.floor(clampedRating)
  const hasHalfStar = clampedRating % 1 >= 0.25 && clampedRating % 1 < 0.75
  const ariaLabel = reviewCount
    ? `Rated ${clampedRating.toFixed(1)} out of 5 stars from ${reviewCount} reviews`
    : `Rated ${clampedRating.toFixed(1)} out of 5 stars`

  return (
    <div className="flex items-center gap-1" role="img" aria-label={ariaLabel}>
      {stars.map((star) => (
        <span key={star} className="text-amber-400" aria-hidden>
          {star <= fullStars ? (
            <FilledStar />
          ) : star === fullStars + 1 && hasHalfStar ? (
            <HalfStar />
          ) : (
            <EmptyStar />
          )}
        </span>
      ))}
      {reviewCount !== undefined && (
        <span className="ml-1 text-sm text-gray-500 dark:text-gray-400" aria-hidden>
          ({reviewCount})
        </span>
      )}
    </div>
  )
}

function FilledStar() {
  return (
    <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

function EmptyStar() {
  return (
    <svg className="size-5 text-gray-300 dark:text-gray-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  )
}

function HalfStar() {
  const starPath =
    'M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z'
  return (
    <span className="relative inline-block size-5" aria-hidden>
      <svg className="absolute inset-0 size-5 text-gray-300 dark:text-gray-600" viewBox="0 0 20 20" fill="currentColor">
        <path d={starPath} />
      </svg>
      <svg
        className="absolute inset-0 size-5 overflow-visible text-amber-400"
        viewBox="0 0 20 20"
        style={{ clipPath: 'inset(0 50% 0 0)' }}
      >
        <path fill="currentColor" d={starPath} />
      </svg>
    </span>
  )
}
