import { useState } from 'react'
import { useQuery } from 'react-query'
import { useNavigate } from 'react-router-dom'
import { useLocation_ } from '../context/LocationContext'
import api from '../utils/api'
import PlaceCard from '../components/places/PlaceCard'
import VibeChip from '../components/ui/VibeChip'
import { Loader2, PlusCircle, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import clsx from 'clsx'

const CATEGORIES = ['all', 'cafe', 'restaurant', 'bar', 'park', 'market', 'gym', 'library']

export default function PlacesPage() {
  const { location }     = useLocation_()
  const { user }         = useAuth()
  const navigate         = useNavigate()
  const [category, setCat] = useState('all')
  const [vibeFilter, setVibe] = useState(null)
  const [search, setSearch]   = useState('')

  const { data: vibes = [] } = useQuery('vibes', () => api.get('/vibes').then(r => r.data))

  const { data: places = [], isLoading } = useQuery(
    ['places', location?.lat, location?.lng, category, vibeFilter],
    async () => {
      if (!location) return []
      const params = new URLSearchParams({
        lat: location.lat, lng: location.lng, radius: 15000, limit: 40,
        ...(category !== 'all' && { category }),
        ...(vibeFilter && { vibe: vibeFilter }),
      })
      const { data } = await api.get(`/places/nearby?${params}`)
      return data
    },
    { enabled: !!location }
  )

  const filtered = places.filter(p =>
    search ? p.name.toLowerCase().includes(search.toLowerCase()) : true
  )

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-2xl font-display text-stone-900">Nearby Places</h1>
          <p className="text-xs text-stone-400 mt-0.5">Discover spots around you</p>
        </div>
        {user && (
          <button onClick={() => navigate('/places/new')} className="btn-primary flex items-center gap-1.5 text-xs">
            <PlusCircle size={14} /> Add Place
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          className="input pl-9"
          placeholder="Search places..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Category tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 mb-3 scrollbar-hide">
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setCat(c)}
            className={clsx('shrink-0 text-xs px-3 py-1.5 rounded-full border transition-all capitalize',
              category === c ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-stone-500 border-cream-300 hover:bg-cream-100'
            )}>
            {c}
          </button>
        ))}
      </div>

      {/* Vibe filters */}
      {vibes.length > 0 && (
        <div className="flex gap-1.5 overflow-x-auto pb-2 mb-4">
          <button onClick={() => setVibe(null)}
            className={clsx('vibe-chip shrink-0 text-xs px-2.5 py-1',
              !vibeFilter ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-cream-50 border-cream-300 text-stone-500'
            )}>
            All vibes
          </button>
          {vibes.map(v => (
            <div key={v._id} className="shrink-0">
              <VibeChip vibe={v} size="xs" active={vibeFilter === v._id} onClick={() => setVibe(vibeFilter === v._id ? null : v._id)} />
            </div>
          ))}
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-orange-400" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🗺️</p>
          <p className="text-stone-500 text-sm font-medium">No places found</p>
          <p className="text-stone-400 text-xs mt-1">Try a different filter or add one!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map(p => <PlaceCard key={p._id} place={p} />)}
        </div>
      )}
    </div>
  )
}
