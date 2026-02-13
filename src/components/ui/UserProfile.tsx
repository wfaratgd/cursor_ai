import { Avatar } from './Avatar'
import { Button } from '../common/Button'
import { StatItem } from './StatItem'

function formatCount(num: number): string {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1)}M`
  }
  if (num >= 1_000) {
    return `${(num / 1_000).toFixed(1)}K`
  }
  return num.toString()
}

export interface UserProfileProps {
  /** URL for the user's avatar image */
  avatar: string
  /** Display name */
  name: string
  /** Username/handle (e.g., @username) */
  username?: string
  /** User bio/description */
  bio: string
  /** Number of followers */
  followers: number
  /** Number of accounts the user follows */
  following: number
  /** Number of posts */
  posts: number
  /** Whether the current user is following this profile */
  isFollowing?: boolean
  /** Whether this is the current user's own profile (shows Edit instead of Follow/Message) */
  isOwnProfile?: boolean
  /** Callback when follow/unfollow is clicked */
  onFollow?: () => void
  /** Callback when message is clicked */
  onMessage?: () => void
  /** Callback when edit profile is clicked */
  onEditProfile?: () => void
  /** Whether follow button is in loading state */
  isFollowLoading?: boolean
}

export function UserProfile({
  avatar,
  name,
  username,
  bio,
  followers,
  following,
  posts,
  isFollowing = false,
  isOwnProfile = false,
  onFollow,
  onMessage,
  onEditProfile,
  isFollowLoading = false,
}: UserProfileProps) {
  return (
    <article
      className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-lg dark:shadow-gray-950/50 overflow-hidden"
      aria-label="User profile"
    >
      {/* Cover / Header area - optional gradient bar */}
      <div
        className="h-24 sm:h-32 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-pink-500"
        aria-hidden
      />

      <div className="px-4 sm:px-8 pb-6 -mt-12 sm:-mt-16 relative">
        <Avatar src={avatar} name={name} />

        {/* Name and username */}
        <div className="mt-4">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
            {name}
          </h1>
          {username && (
            <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base">
              @{username.replace(/^@/, '')}
            </p>
          )}
        </div>

        {/* Bio */}
        {bio && (
          <p className="mt-3 text-gray-700 dark:text-gray-300 text-sm sm:text-base leading-relaxed max-w-prose">
            {bio}
          </p>
        )}

        {/* Stats */}
        <div
          className="flex gap-6 mt-4 text-sm sm:text-base"
          role="group"
          aria-label="Profile statistics"
        >
          <StatItem
            value={posts}
            label="posts"
            ariaLabel={`${formatCount(posts)} posts`}
          />
          <StatItem
            value={followers}
            label="followers"
            ariaLabel={`${formatCount(followers)} followers`}
          />
          <StatItem
            value={following}
            label="following"
            ariaLabel={`${formatCount(following)} following`}
          />
        </div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-2 sm:gap-3 mt-5">
          {isOwnProfile ? (
            <Button
              onClick={onEditProfile}
              variant="primary"
              className="min-h-[44px] min-w-[44px] sm:min-w-0 rounded-full"
              aria-label="Edit your profile"
            >
              Edit Profile
            </Button>
          ) : (
            <>
              <Button
                onClick={onFollow}
                variant="primary"
                disabled={isFollowLoading}
                className="min-h-[44px] min-w-[44px] sm:min-w-[120px] rounded-full"
                aria-label={isFollowing ? 'Unfollow user' : 'Follow user'}
                aria-busy={isFollowLoading}
              >
                {isFollowLoading ? (
                  <span className="flex items-center gap-2" aria-live="polite">
                    <LoadingSpinner aria-hidden />
                    Following...
                  </span>
                ) : isFollowing ? (
                  'Following'
                ) : (
                  'Follow'
                )}
              </Button>
              <Button
                onClick={onMessage}
                variant="secondary"
                className="min-h-[44px] min-w-[44px] sm:min-w-[120px] rounded-full"
                aria-label="Send message"
              >
                Message
              </Button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function LoadingSpinner({ 'aria-hidden': ariaHidden }: { 'aria-hidden'?: boolean }) {
  return (
    <span aria-hidden={ariaHidden} className="inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
  )
}
