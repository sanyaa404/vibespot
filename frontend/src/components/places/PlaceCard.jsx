import { useNavigate } from 'react-router-dom'
import { MapPin, Star, MessageSquare } from 'lucide-react'
import VibeChip from '../ui/VibeChip'

const CATEGORY_EMOJI = {
  cafe: '☕', restaurant: '🍽️', bar: '🍻', park: '🌳',
  market: '🛍️', gym: '💪', library: '📚', other: '📍'
}

export default function PlaceCard({ place }) {
  const navigate = useNavigate()

  return (
    <div
      onClick={() => navigate(`/places/${place._id}`)}
      className="card overflow-hidden cursor-pointer hover:shadow-lifted transition-shadow duration-200 fade-up"
    >
      {/* Image */}
      <div className="aspect-[16/9] bg-cream-200 relative overflow-hidden">
        {place.images?.[0] ? (
          <img src={place.images[0]} alt={place.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">
            {CATEGORY_EMOJI[place.category] || '📍'}
          </div>
        )}
        <div className="absolute top-2 left-2">
          <span className="bg-white/90 backdrop-blur-sm text-[10px] font-semibold text-stone-600 px-2 py-0.5 rounded-full capitalize">
            {place.category}
          </span>
        </div>
      </div>

      <div className="p-3.5">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-semibold text-stone-800 text-sm leading-tight">{place.name}</h3>
          {place.overallRating > 0 && (
            <span className="flex items-center gap-0.5 text-amber-500 text-xs font-semibold shrink-0">
              <Star size={12} className="fill-amber-400" />
              {place.overallRating.toFixed(1)}
            </span>
          )}
        </div>

        {place.address && (
          <p className="text-[11px] text-stone-400 flex items-center gap-1 mb-2">
            <MapPin size={10} /> {place.address}
          </p>
        )}

        {/* Vibes */}
        {place.vibes?.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2">
            {place.vibes.slice(0, 4).map(v => (
              <VibeChip key={v._id} vibe={v} size="xs" onClick={(e) => e.stopPropagation()} />
            ))}
          </div>
        )}

        <p className="text-[10px] text-stone-400 flex items-center gap-1">
          <MessageSquare size={10} /> {place.postsCount || 0} posts
        </p>
      </div>
    </div>
  )
}
