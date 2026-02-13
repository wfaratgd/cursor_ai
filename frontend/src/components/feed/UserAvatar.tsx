import type { User } from './types'

interface UserAvatarProps {
  user: User
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
} as const

export function UserAvatar({ user, size = 'md' }: UserAvatarProps) {
  return (
    <div
      className={`${SIZES[size]} shrink-0 rounded-full border-2 border-white dark:border-gray-800 bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden ring-2 ring-gray-100 dark:ring-gray-800`}
      title={user.name}
    >
      {user.avatarUrl ? (
        <img
          src={user.avatarUrl}
          alt=""
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="font-semibold text-gray-600 dark:text-gray-300">
          {user.name.slice(0, 1)}
        </span>
      )}
    </div>
  )
}
