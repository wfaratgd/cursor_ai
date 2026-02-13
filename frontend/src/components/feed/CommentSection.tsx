import { useState } from 'react'
import { UserAvatar } from './UserAvatar'
import type { Comment } from './types'

function formatTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000)
  if (diff < 60) return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`
  return d.toLocaleDateString()
}

interface CommentSectionProps {
  comments: Comment[]
  currentUserId: string
  onAddComment: (content: string, parentId?: string) => void
}

interface CommentItemProps {
  comment: Comment
  currentUserId: string
  onReply: (parentId: string, content: string) => void
  depth?: number
}

function CommentItem({
  comment,
  currentUserId,
  onReply,
  depth = 0,
}: CommentItemProps) {
  const [showReplyInput, setShowReplyInput] = useState(false)
  const [replyText, setReplyText] = useState('')

  const handleSubmitReply = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = replyText.trim()
    if (!trimmed) return
    onReply(comment.id, trimmed)
    setReplyText('')
    setShowReplyInput(false)
  }

  return (
    <div
      className={depth > 0 ? 'ml-8 mt-3' : 'mt-3'}
      data-testid={`comment-${comment.id}`}
    >
      <div className="flex gap-3">
        <UserAvatar user={comment.author} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm">
            <span className="font-semibold text-gray-900 dark:text-white">
              {comment.author.name}
            </span>
            {' '}
            <span className="text-gray-700 dark:text-gray-300">{comment.content}</span>
          </p>
          <div className="mt-1 flex items-center gap-4">
            <time className="text-xs text-gray-500 dark:text-gray-400">
              {formatTime(comment.createdAt)}
            </time>
            <button
              type="button"
              onClick={() => setShowReplyInput((v) => !v)}
              className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400"
            >
              Reply
            </button>
          </div>

          {showReplyInput && (
            <form onSubmit={handleSubmitReply} className="mt-2">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a reply..."
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="mt-2 flex gap-2">
                <button
                  type="submit"
                  data-testid="reply-submit"
                  disabled={!replyText.trim()}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  Reply
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowReplyInput(false)
                    setReplyText('')
                  }}
                  className="px-3 py-1.5 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {comment.replies?.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              currentUserId={currentUserId}
              onReply={onReply}
              depth={depth + 1}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export function CommentSection({
  comments,
  currentUserId,
  onAddComment,
}: CommentSectionProps) {
  const [showInput, setShowInput] = useState(false)
  const [newComment, setNewComment] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newComment.trim()
    if (!trimmed) return
    onAddComment(trimmed)
    setNewComment('')
    setShowInput(false)
  }

  const handleReply = (parentId: string, content: string) => {
    onAddComment(content, parentId)
  }

  return (
    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          currentUserId={currentUserId}
          onReply={handleReply}
        />
      ))}
      {showInput ? (
        <form data-testid="new-comment-form" onSubmit={handleSubmit} className="mt-3">
          <input
            data-testid="new-comment-input"
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Write a comment..."
            className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            autoFocus
          />
          <div className="mt-2 flex gap-2">
            <button
              type="submit"
              disabled={!newComment.trim()}
              className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
            >
              Comment
            </button>
            <button
              type="button"
              onClick={() => {
                setShowInput(false)
                setNewComment('')
              }}
              className="px-3 py-1.5 rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <button
          type="button"
          data-testid="add-comment-trigger"
          onClick={() => setShowInput(true)}
          className="mt-3 text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          Add a comment...
        </button>
      )}
    </div>
  )
}
