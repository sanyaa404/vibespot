import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from 'react-query'
import api from '../utils/api'
import PostCard from '../components/feed/PostCard'
import VibeChip from '../components/ui/VibeChip'
import StarRating from '../components/ui/StarRating'
import { useAuth } from '../context/AuthContext'
import { ArrowLeft, MapPin, PlusCircle, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function PlaceDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const qc = useQueryClient()
  const [rating, setRating] = useState(0)
  const [submittingRating, setSubmittingRating] = useState(false)
  const [tab, setTab] = useState('posts')

  const { data: place, isLoading: placeLoading } = useQuery(
    ['place', id],
    () => api.get(`/places/${id}`).then(r => r.data)
  )

  const { data: vibes = [] } = useQuery('vibes', () => api.get('/vibes').then(r => r.data))

  const { data: postsData, isLoading: postsLoading } = useQuery(
    ['place-posts', id],
    () => api.get(`/places/${id}/posts`).then(r => r.data),
    { enabled: tab === 'posts' }
  )

  const handleRate = async () => {
    if (!user) { toast.error('Sign in to rate'); return }
    if (!rating) { toast.error('Pick a star rating'); return }
    setSubmittingRating(true)
    try {
      await api.post(`/places/${id}/rate`, { rating })
      qc.invalidateQueries(['place', id])
      toast.success('Rating submitted!')
      setRating(0)
    } catch { toast.error('Could not submit rating') }
    finally { setSubmittingRating(false) }
  }

  const handleAddVibe = async (vibeId) => {
    if (!user) { toast.error('Sign in to add vibes'); return }
    try {
      await api.post(`/places/${id}/vibes/${vibeId}`)
      qc.invalidateQueries(['place', id])
      toast.success('Vibe added!')
    } catch { toast.error('Could not add vibe') }
  }

  const handleVibeVote = async (postId, vibeId, type) => {
    try { await api.post(`/posts/${postId}/vibe-vote`, { vibeId, type }) }
    catch { toast.error('Could not vote') }
  }

  if (placeLoading) return (
    <div className="flex justify-center py-24"><Loader2 size={24} className="animate-spin text-orange-400" /></div>
  )

  if (!place) return (
    <div className="text-center py-16 text-stone-400 text-sm">Place not found.</div>
  )

  const topVibes = vibes.filter(v => !place.vibes?.some(pv => (pv._id || pv) === v._id))

  return (
    <div>
      {/* Back */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      {/* Hero image */}
      <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-cream-200 mb-4">
        {place.images?.[0] ? (
          <img src={place.images[0]} alt={place.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            {place.category === 'cafe' ? '☕' : place.category === 'restaurant' ? '🍽️' : '📍'}
          </div>
        )}
      </div>

      {/* Multiple images */}
      {place.images?.length > 1 && (
        <div className="grid grid-cols-4 gap-1.5 mb-4">
          {place.images.slice(1, 5).map((img, i) => (
            <img key={i} src={img} alt="" className="aspect-square rounded-xl object-cover w-full" />
          ))}
        </div>
      )}

      {/* Info */}
      <div className="mb-4">
        <div className="flex items-start justify-between gap-2">
          <h1 className="font-display text-2xl text-stone-900 leading-tight">{place.name}</h1>
          <span className="text-xs bg-cream-100 border border-cream-300 text-stone-600 px-2.5 py-1 rounded-full capitalize shrink-0">
            {place.category}
          </span>
        </div>
        {place.address && (
          <p className="text-sm text-stone-400 flex items-center gap-1 mt-1">
            <MapPin size={13} /> {place.address}
          </p>
        )}

        {/* Rating */}
        <div className="flex items-center gap-3 mt-2">
          <StarRating value={Math.round(place.overallRating || 0)} readonly size={18} />
          <span className="text-sm font-semibold text-stone-700">
            {place.overallRating > 0 ? place.overallRating.toFixed(1) : 'No ratings yet'}
          </span>
          {place.ratingCount > 0 && (
            <span className="text-xs text-stone-400">({place.ratingCount} ratings)</span>
          )}
        </div>

        {place.description && (
          <p className="text-sm text-stone-600 mt-2 leading-relaxed">{place.description}</p>
        )}
      </div>

      {/* Vibes on this place */}
      {place.vibes?.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Vibes here</p>
          <div className="flex flex-wrap gap-2">
            {place.vibes.map(v => (
              <VibeChip
                key={v._id} vibe={v}
                count={place.vibeCounts?.[v._id] || 0}
                onClick={() => {}}
              />
            ))}
          </div>
        </div>
      )}

      {/* Add vibe */}
      {user && topVibes.length > 0 && (
        <div className="card p-3.5 mb-5">
          <p className="text-xs font-semibold text-stone-500 mb-2">+ Add a vibe</p>
          <div className="flex flex-wrap gap-1.5">
            {topVibes.slice(0, 8).map(v => (
              <VibeChip key={v._id} vibe={v} size="xs" onClick={() => handleAddVibe(v._id)} />
            ))}
          </div>
        </div>
      )}

      {/* Rate this place */}
      {user && (
        <div className="card p-3.5 mb-5">
          <p className="text-xs font-semibold text-stone-500 mb-2">Rate this place</p>
          <div className="flex items-center gap-3">
            <StarRating value={rating} onChange={setRating} size={22} />
            {rating > 0 && (
              <button onClick={handleRate} disabled={submittingRating} className="btn-primary text-xs px-3 py-1.5">
                {submittingRating ? '...' : 'Submit'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-5 border-b border-cream-200 mb-4">
        {['posts', 'about'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={clsx('pb-2 text-sm capitalize transition-colors', tab === t ? 'tab-active' : 'tab-inactive')}>
            {t}
          </button>
        ))}
        {user && (
          <button onClick={() => navigate(`/post/new?placeId=${id}&placeName=${encodeURIComponent(place.name)}`)}
            className="ml-auto btn-primary flex items-center gap-1 text-xs px-3 py-1.5 mb-1">
            <PlusCircle size={13} /> Post here
          </button>
        )}
      </div>

      {/* Posts tab */}
      {tab === 'posts' && (
        postsLoading ? (
          <div className="flex justify-center py-10"><Loader2 size={20} className="animate-spin text-orange-400" /></div>
        ) : postsData?.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-3xl mb-2">📸</p>
            <p className="text-stone-400 text-sm">No posts yet. Be the first!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {postsData?.map(post => (
              <PostCard key={post._id} post={post} onVibeVote={handleVibeVote} />
            ))}
          </div>
        )
      )}

      {/* About tab */}
      {tab === 'about' && (
        <div className="space-y-3 text-sm text-stone-600">
          <div className="card p-4">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-1">Added by</p>
            <p>@{place.createdBy?.username || 'unknown'}</p>
          </div>
          <div className="card p-4">
            <p className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-1">Total posts</p>
            <p>{place.postsCount || 0} posts</p>
          </div>
        </div>
      )}
    </div>
  )
}
