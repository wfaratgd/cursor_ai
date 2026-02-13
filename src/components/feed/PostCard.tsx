import { useState } from 'react'
import { UserAvatar } from './UserAvatar'
import { CommentSection } from './CommentSection'
import type { Post } from './types'

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  if (diff < 2592000) return `${Math.floor(diff / 604800)}w ago`
  return d.toLocaleDateString()
}

interface PostCardProps {
  post: Post
  currentUserId: string
  onLike: (postId: string) => void
  onComment: (postId: string, content: string, parentId?: string) => void
  onShare: (postId: string) => void
}

export function PostCard({
  post,
  currentUserId,
  onLike,
  onComment,
  onShare,
}: PostCardProps) {
  const [showComments, setShowComments] = useState(false)
  const isLiked = post.likes.includes(currentUserId)

  const handleLike = () => onLike(post.id)
  const handleShare = () => onShare(post.id)

  return (
    <article
      data-testid={`post-${post.id}`}
      className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden shadow-sm"
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4">
        <UserAvatar user={post.author} size="md" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900 dark:text-white truncate">
            {post.author.name}
          </p>
          <time
            dateTime={post.createdAt}
            className="text-xs text-gray-500 dark:text-gray-400"
          >
            {formatTime(post.createdAt)}
          </time>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words">
          {post.content}
        </p>
      </div>

      {/* Images */}
      {post.images && post.images.length > 0 && (
        <div
          className={`grid gap-1 ${
            post.images.length === 1
              ? 'grid-cols-1'
              : post.images.length === 2
                ? 'grid-cols-2'
                : 'grid-cols-2'
          }`}
        >
          {post.images.map((src, i) => (
            <div
              key={i}
              className={`relative bg-gray-100 dark:bg-gray-800 ${
                post.images!.length === 1 ? 'aspect-video' : 'aspect-square'
              }`}
            >
              <img
                src={src}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-2 border-t border-gray-100 dark:border-gray-800">
        <button
          type="button"
          data-testid={`post-${post.id}-like`}
          aria-label={isLiked ? 'Unlike post' : 'Like post'}
          onClick={handleLike}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
            isLiked
              ? 'text-red-500 dark:text-red-400'
              : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
          }`}
        >
          <LikeIcon filled={isLiked} />
          <span className="text-sm font-medium">
            {post.likes.length > 0 ? post.likes.length : 'Like'}
          </span>
        </button>
        <button
          type="button"
          data-testid={`post-${post.id}-comment`}
          aria-label="Comment on post"
          onClick={() => setShowComments((v) => !v)}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <CommentIcon />
          <span className="text-sm font-medium">
            {post.comments.length > 0 ? post.comments.length : 'Comment'}
          </span>
        </button>
        <button
          type="button"
          data-testid={`post-${post.id}-share`}
          aria-label="Share post"
          onClick={handleShare}
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ShareIcon />
          <span className="text-sm font-medium">Share</span>
        </button>
      </div>

      {/* Comment section */}
      {showComments && (
        <div className="px-4 pb-4">
          <CommentSection
            comments={post.comments}
            currentUserId={currentUserId}
            onAddComment={(content, parentId) =>
              onComment(post.id, content, parentId)
            }
          />
        </div>
      )}
    </article>
  )
}

function LikeIcon({ filled }: { filled?: boolean }) {
  return (
    <svg
      className="w-5 h-5"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
      />
    </svg>
  )
}

function CommentIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    </svg>
  )
}

function ShareIcon() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
      />
    </svg>
  )
}
