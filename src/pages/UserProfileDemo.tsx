import { useState } from 'react'
import { UserProfile } from '../components'

interface DemoProfile {
  id: string
  avatar: string
  name: string
  username: string
  bio: string
  followers: number
  following: number
  posts: number
}

const DEMO_PROFILES: DemoProfile[] = [
  {
    id: 'alex',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    name: 'Alex Rivera',
    username: 'alexdesigns',
    bio: 'Product designer & coffee enthusiast. Building things that make people smile. ✨ Occasionally I share design tips and side project updates.',
    followers: 12400,
    following: 892,
    posts: 156,
  },
  {
    id: 'jordan',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan',
    name: 'Jordan Kim',
    username: 'jordankim',
    bio: 'Photographer | Travel addict | 47 countries and counting. Capturing moments one frame at a time.',
    followers: 892000,
    following: 234,
    posts: 1247,
  },
  {
    id: 'sam',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sam',
    name: 'Sam Chen',
    username: 'samcodes',
    bio: 'Full-stack developer. Open source contributor. Sometimes I tweet about code.',
    followers: 42,
    following: 156,
    posts: 8,
  },
  {
    id: 'taylor',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Taylor',
    name: 'Taylor Morgan',
    username: 'taylorm',
    bio: '',
    followers: 1200,
    following: 500,
    posts: 23,
  },
]

export function UserProfileDemo() {
  const [followingIds, setFollowingIds] = useState<Set<string>>(new Set(['jordan']))
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set())

  const handleFollow = (id: string) => {
    setLoadingIds((prev) => new Set(prev).add(id))
    setTimeout(() => {
      setFollowingIds((prev) => {
        const next = new Set(prev)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
      setLoadingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }, 600)
  }

  const handleMessage = (name: string) => () => {
    alert(`Message sent to ${name}`)
  }

  const handleEditProfile = (name: string) => () => {
    alert(`Editing ${name}'s profile`)
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-950 py-12 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto mb-12 text-center">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          UserProfile Demo
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          A showcase of different user profile variations
        </p>
      </div>

      <div className="max-w-2xl mx-auto space-y-12">
        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Creator profile — not following
          </h2>
          <UserProfile
            avatar={DEMO_PROFILES[0].avatar}
            name={DEMO_PROFILES[0].name}
            username={DEMO_PROFILES[0].username}
            bio={DEMO_PROFILES[0].bio}
            followers={DEMO_PROFILES[0].followers}
            following={DEMO_PROFILES[0].following}
            posts={DEMO_PROFILES[0].posts}
            isFollowing={followingIds.has(DEMO_PROFILES[0].id)}
            isOwnProfile={false}
            onFollow={() => handleFollow(DEMO_PROFILES[0].id)}
            onMessage={handleMessage(DEMO_PROFILES[0].name)}
            onEditProfile={handleEditProfile(DEMO_PROFILES[0].name)}
            isFollowLoading={loadingIds.has(DEMO_PROFILES[0].id)}
          />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Influencer profile — already following (high stats)
          </h2>
          <UserProfile
            avatar={DEMO_PROFILES[1].avatar}
            name={DEMO_PROFILES[1].name}
            username={DEMO_PROFILES[1].username}
            bio={DEMO_PROFILES[1].bio}
            followers={DEMO_PROFILES[1].followers}
            following={DEMO_PROFILES[1].following}
            posts={DEMO_PROFILES[1].posts}
            isFollowing={followingIds.has(DEMO_PROFILES[1].id)}
            isOwnProfile={false}
            onFollow={() => handleFollow(DEMO_PROFILES[1].id)}
            onMessage={handleMessage(DEMO_PROFILES[1].name)}
            onEditProfile={handleEditProfile(DEMO_PROFILES[1].name)}
            isFollowLoading={loadingIds.has(DEMO_PROFILES[1].id)}
          />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            New user — low stats
          </h2>
          <UserProfile
            avatar={DEMO_PROFILES[2].avatar}
            name={DEMO_PROFILES[2].name}
            username={DEMO_PROFILES[2].username}
            bio={DEMO_PROFILES[2].bio}
            followers={DEMO_PROFILES[2].followers}
            following={DEMO_PROFILES[2].following}
            posts={DEMO_PROFILES[2].posts}
            isFollowing={followingIds.has(DEMO_PROFILES[2].id)}
            isOwnProfile={false}
            onFollow={() => handleFollow(DEMO_PROFILES[2].id)}
            onMessage={handleMessage(DEMO_PROFILES[2].name)}
            onEditProfile={handleEditProfile(DEMO_PROFILES[2].name)}
            isFollowLoading={loadingIds.has(DEMO_PROFILES[2].id)}
          />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Minimal bio — no description
          </h2>
          <UserProfile
            avatar={DEMO_PROFILES[3].avatar}
            name={DEMO_PROFILES[3].name}
            username={DEMO_PROFILES[3].username}
            bio={DEMO_PROFILES[3].bio}
            followers={DEMO_PROFILES[3].followers}
            following={DEMO_PROFILES[3].following}
            posts={DEMO_PROFILES[3].posts}
            isFollowing={followingIds.has(DEMO_PROFILES[3].id)}
            isOwnProfile={false}
            onFollow={() => handleFollow(DEMO_PROFILES[3].id)}
            onMessage={handleMessage(DEMO_PROFILES[3].name)}
            onEditProfile={handleEditProfile(DEMO_PROFILES[3].name)}
            isFollowLoading={loadingIds.has(DEMO_PROFILES[3].id)}
          />
        </section>

        <section>
          <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">
            Own profile — Edit Profile variant
          </h2>
          <UserProfile
            avatar={DEMO_PROFILES[0].avatar}
            name={DEMO_PROFILES[0].name}
            username={DEMO_PROFILES[0].username}
            bio={DEMO_PROFILES[0].bio}
            followers={DEMO_PROFILES[0].followers}
            following={DEMO_PROFILES[0].following}
            posts={DEMO_PROFILES[0].posts}
            isOwnProfile
            onEditProfile={() => alert('Edit profile clicked')}
          />
        </section>
      </div>
    </div>
  )
}
