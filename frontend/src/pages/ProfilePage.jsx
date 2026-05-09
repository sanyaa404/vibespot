import { useAuth } from '../context/AuthContext'
import { useQuery } from 'react-query'
import api from '../utils/api'
import PostCard from '../components/feed/PostCard'
import { Loader2, MapPin, LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

export default function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const { data: postsData, isLoading } = useQuery(
    ['my-posts', user?._id],
    async () => {
      const { data } = await api.get(`/posts?userId=${user._id}&limit=20`)
      return data
    },
    { enabled: !!user }
  )

  const handleLogout = async () => {
    await logout()
    toast.success('Logged out')
    navigate('/login')
  }

  if (!user) return null

  const initial = user.username?.[0]?.toUpperCase() || '?'

  return (
    <div>
      {/* Profile header */}
      <div className="card p-5 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-200 to-amber-100 flex items-center justify-center text-2xl font-display text-orange-700 shrink-0">
            {initial}
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-display text-xl text-stone-900">@{user.username}</h1>
            <p className="text-xs text-stone-400 mt-0.5">{user.email}</p>
            {user.bio && <p className="text-sm text-stone-600 mt-1">{user.bio}</p>}
            <p className="text-[11px] text-stone-400 mt-1 flex items-center gap-1">
              <MapPin size={10} /> {user.city || 'Delhi'}
              <span className="mx-1.5 text-stone-200">·</span>
              Joined {formatDistanceToNow(new Date(user.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-4 pt-4 border-t border-cream-100">
          {[
            { label: 'Posts', value: user.postsCount || postsData?.total || 0 },
            { label: 'Followers', value: user.followersCount || 0 },
            { label: 'Following', value: user.followingCount || 0 },
          ].map(s => (
            <div key={s.label} className="text-center">
              <p className="font-display text-lg text-stone-900 leading-none">{s.value}</p>
              <p className="text-[10px] text-stone-400 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 mb-5">
        <button onClick={() => navigate('/post/new')} className="btn-primary flex-1 text-sm py-2.5">
          + New post
        </button>
        <button onClick={handleLogout} className="btn-secondary flex items-center gap-1.5 text-sm px-4 py-2.5">
          <LogOut size={15} /> Sign out
        </button>
      </div>

      {/* My posts */}
      <h2 className="font-semibold text-stone-700 text-sm mb-3">Your posts</h2>

      {isLoading ? (
        <div className="flex justify-center py-10"><Loader2 size={20} className="animate-spin text-orange-400" /></div>
      ) : postsData?.posts?.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-3xl mb-2">🗺️</p>
          <p className="text-stone-400 text-sm">No posts yet. Drop your first vibe!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {postsData?.posts?.map(post => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      )}
    </div>
  )
}
