import { useSearchParams } from 'react-router-dom'
import { Feed } from '../components/feed'

export function FeedPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const hasError = searchParams.get('error') === '1'

  const dismissError = () => {
    const next = new URLSearchParams(searchParams)
    next.delete('error')
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Feed
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Share updates and connect with others
          </p>
        </div>

        {hasError ? (
          <div
            data-testid="feed-error"
            role="alert"
            className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4"
          >
            <p className="font-medium text-red-800 dark:text-red-400">
              Failed to load feed
            </p>
            <p className="mt-1 text-sm text-red-700 dark:text-red-300">
              Something went wrong. Please try again.
            </p>
            <button
              type="button"
              onClick={dismissError}
              data-testid="feed-error-dismiss"
              className="mt-3 px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700"
            >
              Dismiss
            </button>
          </div>
        ) : (
          <Feed />
        )}
      </div>
    </div>
  )
}
