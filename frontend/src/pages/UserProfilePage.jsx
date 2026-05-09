import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from 'react-query'
import api from '../utils/api'
import { useAuth } from '../context/AuthContext'
import PostCard from '../components/feed/PostCard'
import { ArrowLeft, MapPin, Loader2, UserCheck, UserPlus } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function UserProfilePage() {
  const { id }     = useParams()
  const { user: me } = useAuth()
  const navigate   = useNavigate()
  const qc         = useQueryClient()
  const [following, setFollowing] = useState(null) // null = not yet loaded
  const [toggling, setToggling]   = useState(false)
  const [tab, setTab]             = useState('posts')

  const { data, isLoading } = useQuery(
    ['user-profile', id],
    async () => {
      const { data } = await api.get(`/users/${id}`)
      setFollowing(data.isFollowing)
      return data.user
    }
  )

  const { data: posts = [], isLoading: postsLoading } = useQuery(
    ['user-posts', id],
    () => api.get(`/posts?userId=${id}&limit=30`).then(r => r.data.posts),
    { enabled: tab === 'posts' }
  )

  const { data: followers = [] } = useQuery(
    ['user-followers', id],
    () => api.get(`/users/${id}/followers`).then(r => r.data),
    { enabled: tab === 'followers' }
  )

  const { data: followingList = [] } = useQuery(
    ['user-following', id],
    () => api.get(`/users/${id}/following`).then(r => r.data),
    { enabled: tab === 'following' }
  )

  const handleFollow = async () => {
    if (!me) { toast.error('Sign in to follow'); return }
    setToggling(true)
    try {
      const { data } = await api.post(`/users/${id}/follow`)
      setFollowing(data.following)
      qc.invalidateQueries(['user-profile', id])
      toast.success(data.following ? 'Following! 🎉' : 'Unfollowed')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not follow')
    } finally { setToggling(false) }
  }

  if (isLoading) return (
    <div className="flex justify-center py-24">
      <Loader2 size={24} className="animate-spin text-orange-400" />
    </div>
  )

  if (!data) return (
    <div className="text-center py-16 text-stone-400 text-sm">User not found.</div>
  )

  const initial = data.username?.[0]?.toUpperCase() || '?'
  const isMe    = me && me._id === id

  const tabs = ['posts', 'followers', 'following']

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Profile card */}
      <div className="card p-5 mb-5">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-200 to-amber-100 flex items-center justify-center text-2xl font-display text-orange-700 shrink-0">
            {initial}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="font-display text-xl text-stone-900">@{data.username}</h1>
                {data.bio && <p className="text-sm text-stone-500 mt-0.5">{data.bio}</p>}
                <p className="text-[11px] text-stone-400 mt-1 flex items-center gap-1">
                  <MapPin size={10} /> {data.city || 'Delhi'}
                  <span className="mx-1.5 text-stone-200">·</span>
                  Joined {formatDistanceToNow(new Date(data.createdAt), { addSuffix: true })}
                </p>
              </div>

              {/* Follow button — only show for other users */}
              {me && !isMe && (
                <button
                  onClick={handleFollow}
                  disabled={toggling}
                  className={following
                    ? 'btn-secondary flex items-center gap-1.5 text-xs px-3 py-2'
                    : 'btn-primary flex items-center gap-1.5 text-xs px-3 py-2'
                  }
                >
                  {following
                    ? <><UserCheck size={14} /> Following</>
                    : <><UserPlus size={14} /> Follow</>
                  }
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="flex gap-6 mt-4 pt-4 border-t border-cream-100">
          {[
            { label: 'Posts',     value: data.postsCount     || 0, key: 'posts'     },
            { label: 'Followers', value: data.followersCount || 0, key: 'followers' },
            { label: 'Following', value: data.followingCount || 0, key: 'following' },
          ].map(s => (
            <button key={s.label} onClick={() => setTab(s.key)} className="text-center hover:opacity-70 transition-opacity">
              <p className="font-display text-lg text-stone-900 leading-none">{s.value}</p>
              <p className="text-[10px] text-stone-400 mt-0.5">{s.label}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-5 border-b border-cream-200 mb-4">
        {tabs.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`pb-2 text-sm capitalize transition-colors ${tab === t ? 'tab-active' : 'tab-inactive'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Posts tab */}
      {tab === 'posts' && (
        postsLoading ? (
          <div className="flex justify-center py-10"><Loader2 size={20} className="animate-spin text-orange-400" /></div>
        ) : posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-3xl mb-2">🗺️</p>
            <p className="text-stone-400 text-sm">No posts yet</p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map(post => <PostCard key={post._id} post={post} />)}
          </div>
        )
      )}

      {/* Followers tab */}
      {tab === 'followers' && (
        <UserList users={followers} onNavigate={(uid) => navigate(`/users/${uid}`)} />
      )}

      {/* Following tab */}
      {tab === 'following' && (
        <UserList users={followingList} onNavigate={(uid) => navigate(`/users/${uid}`)} />
      )}
    </div>
  )
}

function UserList({ users, onNavigate }) {
  if (users.length === 0) return (
    <div className="text-center py-10">
      <p className="text-stone-400 text-sm">Nobody here yet</p>
    </div>
  )

  return (
    <div className="space-y-2">
      {users.map(u => (
        <button key={u._id} onClick={() => onNavigate(u._id)}
          className="w-full card p-3.5 flex items-center gap-3 hover:shadow-lifted transition-shadow text-left">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-200 to-amber-100 flex items-center justify-center font-display text-orange-700 shrink-0">
            {u.username?.[0]?.toUpperCase()}
          </div>
          <div>
            <p className="text-sm font-semibold text-stone-800">@{u.username}</p>
            {u.bio && <p className="text-xs text-stone-400 truncate max-w-xs">{u.bio}</p>}
          </div>
        </button>
      ))}
    </div>
  )
}
