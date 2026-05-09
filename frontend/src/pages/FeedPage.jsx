import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { useLocation_ } from '../context/LocationContext'
import api from '../utils/api'
import PostCard from '../components/feed/PostCard'
import { getSocket } from '../utils/socket'
import { Loader2, MapPin, AlertCircle } from 'lucide-react'
import clsx from 'clsx'
import toast from 'react-hot-toast'

const FILTERS = [
  { key: 'new',      label: 'New'         },
  { key: 'trending', label: '🔥 Trending' },
  { key: 'hidden',   label: '💎 Hidden'   },
]

export default function FeedPage() {
  const { location, status } = useLocation_()
  const [filter, setFilter]   = useState('new')
  const [vibeFilter, setVibeFilter] = useState(null)
  const qc = useQueryClient()

  const { data, isLoading, isError } = useQuery(
    ['feed', filter, location?.lat, location?.lng, vibeFilter],
    async () => {
      if (!location) return { posts: [] }
      const params = new URLSearchParams({
        lat: location.lat, lng: location.lng,
        radius: 10000, filter, limit: 30,
        ...(vibeFilter && { vibe: vibeFilter }),
      })
      const { data } = await api.get(`/posts?${params}`)
      return data
    },
    { enabled: !!location }
  )

  // Live socket updates
  useEffect(() => {
    if (!location) return
    const socket = getSocket()
    socket.emit('join_area', { lat: location.lat, lng: location.lng })
    socket.on('post_added', (post) => {
      qc.setQueryData(['feed', filter, location.lat, location.lng, vibeFilter], (old) => {
        if (!old) return { posts: [post] }
        const exists = old.posts.some(p => p._id === post._id)
        if (exists) return old
        toast('New post nearby 📍', { icon: '🗺️' })
        return { ...old, posts: [post, ...old.posts] }
      })
    })
    return () => { socket.off('post_added') }
  }, [location, filter, vibeFilter, qc])

  const handleVibeVote = async (postId, vibeId, type) => {
    try {
      await api.post(`/posts/${postId}/vibe-vote`, { vibeId, type })
    } catch { toast.error('Could not vote') }
  }

  return (
    <div>
      {/* Location banner */}
      {status === 'denied' && (
        <div className="mb-4 flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5">
          <AlertCircle size={14} /> Using default location (Delhi). Enable location for accurate feed.
        </div>
      )}

      {location && (
        <p className="text-[11px] text-stone-400 flex items-center gap-1 mb-4">
          <MapPin size={11} className="text-orange-400" />
          Showing posts within 10 km · {location.city}
        </p>
      )}

      {/* Filter tabs */}
      <div className="flex gap-4 border-b border-cream-200 mb-5">
        {FILTERS.map(f => (
          <button key={f.key} onClick={() => setFilter(f.key)}
            className={clsx('pb-2 text-sm transition-colors', filter === f.key ? 'tab-active' : 'tab-inactive')}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Posts */}
      {isLoading && (
        <div className="flex items-center justify-center py-16">
          <Loader2 size={24} className="animate-spin text-orange-400" />
        </div>
      )}

      {isError && (
        <div className="text-center py-12 text-stone-400 text-sm">
          <AlertCircle size={32} className="mx-auto mb-2 opacity-40" />
          Could not load feed. Make sure the backend is running.
        </div>
      )}

      {!isLoading && data?.posts?.length === 0 && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🏙️</p>
          <p className="text-stone-500 text-sm font-medium">No posts nearby yet</p>
          <p className="text-stone-400 text-xs mt-1">Be the first to drop a vibe!</p>
        </div>
      )}

      <div className="space-y-4">
        {data?.posts?.map(post => (
          <PostCard key={post._id} post={post} onVibeVote={handleVibeVote} />
        ))}
      </div>
    </div>
  )
}
