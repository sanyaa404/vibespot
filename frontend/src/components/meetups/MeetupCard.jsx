import { Users, MapPin, Clock } from 'lucide-react'
import { format, formatDistanceToNow } from 'date-fns'
import VibeChip from '../ui/VibeChip'
import api from '../../utils/api'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'
import { useState } from 'react'
import clsx from 'clsx'

export default function MeetupCard({ meetup: initial }) {
  const { user } = useAuth()
  const [meetup, setMeetup] = useState(initial)
  const [joining, setJoining] = useState(false)

  const joined    = user && meetup.participants?.some(p => (p._id || p) === user._id)
  const isFull    = meetup.participants?.length >= meetup.maxParticipants
  const isCreator = user && (meetup.creatorId?._id || meetup.creatorId) === user._id

  const handleJoin = async () => {
    if (!user) { toast.error('Sign in to join'); return }
    setJoining(true)
    try {
      const { data } = await api.post(`/meetups/${meetup._id}/join`)
      setMeetup(data)
      toast.success('You\'re in! 🎉')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not join')
    } finally { setJoining(false) }
  }

  return (
    <div className="card p-4 fade-up">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div>
          <h3 className="font-semibold text-stone-800 text-sm leading-tight">{meetup.title}</h3>
          <p className="text-[11px] text-stone-400 mt-0.5">
            by @{meetup.creatorId?.username || 'someone'}
          </p>
        </div>
        <span className="text-[10px] font-mono bg-orange-50 text-orange-600 border border-orange-200 px-2 py-0.5 rounded-full shrink-0">
          {meetup.participants?.length}/{meetup.maxParticipants}
        </span>
      </div>

      {meetup.description && (
        <p className="text-xs text-stone-500 mb-2 leading-relaxed">{meetup.description}</p>
      )}

      <div className="flex flex-wrap gap-3 text-[11px] text-stone-500 mb-3">
        <span className="flex items-center gap-1"><Clock size={11} /> {format(new Date(meetup.time), 'EEE, dd MMM · h:mm a')}</span>
        {meetup.address && <span className="flex items-center gap-1"><MapPin size={11} /> {meetup.address}</span>}
      </div>

      {meetup.vibes?.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {meetup.vibes.map(v => <VibeChip key={v._id} vibe={v} size="xs" onClick={() => {}} />)}
        </div>
      )}

      {/* Participants avatars */}
      <div className="flex items-center gap-2">
        <div className="flex -space-x-2">
          {meetup.participants?.slice(0, 5).map((p, i) => (
            <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-orange-100 to-amber-50 border-2 border-white flex items-center justify-center text-[10px] font-semibold text-orange-600">
              {(p.username || '?')[0].toUpperCase()}
            </div>
          ))}
          {meetup.participants?.length > 5 && (
            <div className="w-7 h-7 rounded-full bg-cream-200 border-2 border-white flex items-center justify-center text-[9px] text-stone-500">
              +{meetup.participants.length - 5}
            </div>
          )}
        </div>

        {!isCreator && !joined && !isFull && (
          <button onClick={handleJoin} disabled={joining} className="ml-auto btn-primary text-xs px-3 py-1.5">
            {joining ? '...' : 'Join'}
          </button>
        )}
        {joined && !isCreator && (
          <span className="ml-auto text-xs text-teal-600 font-medium">✓ Joined</span>
        )}
        {isFull && !joined && (
          <span className="ml-auto text-xs text-stone-400">Full</span>
        )}
      </div>

      <p className="text-[10px] text-stone-300 mt-2">
        expires {formatDistanceToNow(new Date(meetup.expiresAt), { addSuffix: true })}
      </p>
    </div>
  )
}
