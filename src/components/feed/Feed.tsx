import { useState, useCallback } from 'react'
import { CreatePost } from './CreatePost'
import { PostCard } from './PostCard'
import type { Post, User, Comment } from './types'

const DICE_BEAR = 'https://api.dicebear.com/7.x/avataaars/svg?seed='
const PICSUM = 'https://picsum.photos/seed/'

const CURRENT_USER: User = {
  id: 'current',
  name: 'Alex Rivera',
  avatarUrl: `${DICE_BEAR}Alex`,
}

const SAMPLE_POSTS: Post[] = [
  {
    id: '1',
    author: { id: 'u1', name: 'Jordan Lee', avatarUrl: `${DICE_BEAR}Jordan` },
    content: 'Just shipped a new feature! 🚀 So excited to see how it performs in production.',
    images: [`${PICSUM}post1/800/400`],
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    likes: ['current'],
    comments: [
      {
        id: 'c1',
        author: { id: 'u2', name: 'Sam Chen', avatarUrl: `${DICE_BEAR}Sam` },
        content: 'Congrats! 🎉',
        createdAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      },
    ],
  },
  {
    id: '2',
    author: { id: 'u2', name: 'Sam Chen', avatarUrl: `${DICE_BEAR}Sam` },
    content: 'Beautiful sunset from the office today. Sometimes you just need to step back and appreciate the view.',
    images: [
      `${PICSUM}post2a/400/300`,
      `${PICSUM}post2b/400/300`,
    ],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    likes: ['current', 'u1'],
    comments: [],
  },
  {
    id: '3',
    author: { id: 'u3', name: 'Taylor Kim', avatarUrl: `${DICE_BEAR}Taylor` },
    content: 'Weekend project: rebuilt the home lab. Running 5 containers now. Anyone else into self-hosting?',
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    likes: [],
    comments: [
      {
        id: 'c2',
        author: CURRENT_USER,
        content: 'Nice setup! What stack are you using?',
        createdAt: new Date(Date.now() - 20 * 60 * 60 * 1000).toISOString(),
        replies: [
          {
            id: 'c3',
            author: { id: 'u3', name: 'Taylor Kim', avatarUrl: `${DICE_BEAR}Taylor` },
            content: 'Docker Compose with Traefik, Postgres, Redis, and a few custom APIs.',
            createdAt: new Date(Date.now() - 19 * 60 * 60 * 1000).toISOString(),
          },
        ],
      },
    ],
  },
]

function addCommentToPost(
  post: Post,
  content: string,
  author: User,
  parentId?: string
): Post {
  const newComment: Comment = {
    id: `c-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    author,
    content,
    createdAt: new Date().toISOString(),
  }

  if (!parentId) {
    return {
      ...post,
      comments: [...post.comments, newComment],
    }
  }

  const addReply = (comments: Comment[]): Comment[] =>
    comments.map((c) => {
      if (c.id === parentId) {
        return {
          ...c,
          replies: [...(c.replies ?? []), newComment],
        }
      }
      if (c.replies?.length) {
        return { ...c, replies: addReply(c.replies) }
      }
      return c
    })

  return {
    ...post,
    comments: addReply(post.comments),
  }
}

export function Feed() {
  const [posts, setPosts] = useState<Post[]>(SAMPLE_POSTS)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const handleCreatePost = useCallback((content: string) => {
    const newPost: Post = {
      id: `p-${Date.now()}`,
      author: CURRENT_USER,
      content,
      createdAt: new Date().toISOString(),
      likes: [],
      comments: [],
    }
    setPosts((prev) => [newPost, ...prev])
  }, [])

  const handleLike = useCallback((postId: string) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p
        const liked = p.likes.includes(CURRENT_USER.id)
        return {
          ...p,
          likes: liked
            ? p.likes.filter((id) => id !== CURRENT_USER.id)
            : [...p.likes, CURRENT_USER.id],
        }
      })
    )
  }, [])

  const handleComment = useCallback(
    (postId: string, content: string, parentId?: string) => {
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? addCommentToPost(p, content, CURRENT_USER, parentId)
            : p
        )
      )
    },
    []
  )

  /** Placeholder for share functionality */
  const handleShare = useCallback((postId: string) => {
    // Placeholder: could open share dialog, copy link, etc.
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`)
    }
    // No alert in tests - clipboard API works silently
  }, [])

  /** Placeholder for infinite scroll */
  const handleLoadMore = useCallback(() => {
    setIsLoadingMore(true)
    setTimeout(() => {
      setIsLoadingMore(false)
      // Placeholder: in a real app, fetch more posts here
    }, 1500)
  }, [])

  return (
    <div className="max-w-xl mx-auto space-y-6" data-testid="feed">
      <CreatePost currentUser={CURRENT_USER} onSubmit={handleCreatePost} />

      <div className="space-y-6">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            currentUserId={CURRENT_USER.id}
            onLike={handleLike}
            onComment={handleComment}
            onShare={handleShare}
          />
        ))}
      </div>

      {/* Infinite scroll placeholder */}
      <div
        className="flex flex-col items-center py-8"
        data-testid="infinite-scroll-sentinel"
      >
        <button
          type="button"
          onClick={handleLoadMore}
          disabled={isLoadingMore}
          className="px-6 py-3 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          {isLoadingMore ? 'Loading...' : 'Load more'}
        </button>
        <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
          Infinite scroll placeholder — replace with IntersectionObserver
        </p>
      </div>
    </div>
  )
}
