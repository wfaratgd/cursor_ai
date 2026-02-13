export interface User {
  id: string
  name: string
  avatarUrl?: string
}

export interface Comment {
  id: string
  author: User
  content: string
  createdAt: string
  replies?: Comment[]
}

export interface Post {
  id: string
  author: User
  content: string
  images?: string[]
  createdAt: string
  likes: string[]
  comments: Comment[]
}
