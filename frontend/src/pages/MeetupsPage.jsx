import { useState, useEffect } from 'react'
import { useQuery, useQueryClient } from 'react-query'
import { useLocation_ } from '../context/LocationContext'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'
import { getSocket } from '../utils/socket'
import MeetupCard from '../components/meetups/MeetupCard'
import { Loader2, PlusCircle, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { addHours } from 'date-fns'

export default function MeetupsPage() {
  const { location } = useLocation_()
  const { user } = useAuth()
  const qc = useQueryClient()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '', description: '', address: '',
    time: new Date(Date.now() + 2 * 3600_000).toISOString().slice(0, 16),
    maxParticipants: 10, expiresInHours: 6,
  })
  const [submitting, setSubmitting] = useState(false)

  const { data: meetups = [], isLoading } = useQuery(
    ['meetups', location?.lat, location?.lng],
    async () => {
      if (!location) return []
      const params = new URLSearchParams({ lat: location.lat, lng: location.lng, radius: 10000 })
      return api.get(`/meetups/nearby?${params}`).then(r => r.data)
    },
    { enabled: !!location, refetchInterval: 30_000 }
  )

  useEffect(() => {
    const socket = getSocket()
    socket.on('new_meetup', (m) => {
      qc.setQueryData(['meetups', location?.lat, location?.lng], old => {
        if (!old) return [m]
        if (old.some(x => x._id === m._id)) return old
        toast('New meetup nearby! 🎉')
        return [m, ...old]
      })
    })
    socket.on('meetup_updated', (m) => {
      qc.setQueryData(['meetups', location?.lat, location?.lng], old =>
        (old || []).map(x => x._id === m._id ? m : x)
      )
    })
    return () => { socket.off('new_meetup'); socket.off('meetup_updated') }
  }, [location, qc])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!user) { toast.error('Sign in first'); return }
    if (!location) { toast.error('Location required'); return }
    setSubmitting(true)
    try {
      await api.post('/meetups', {
        ...form,
        lat: location.lat,
        lng: location.lng,
      })
      qc.invalidateQueries(['meetups'])
      toast.success('Meetup created! 🎊')
      setShowForm(false)
      setForm({ title: '', description: '', address: '',
        time: new Date(Date.now() + 2 * 3600_000).toISOString().slice(0, 16),
        maxParticipants: 10, expiresInHours: 6 })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create')
    } finally { setSubmitting(false) }
  }

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-display text-stone-900">Meetups</h1>
          <p className="text-xs text-stone-400 mt-0.5">Spontaneous hangouts near you</p>
        </div>
        {user && (
          <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-1.5 text-xs">
            {showForm ? <X size={14} /> : <PlusCircle size={14} />}
            {showForm ? 'Cancel' : 'Create'}
          </button>
        )}
      </div>

      {/* Create form */}
      {showForm && (
        <form onSubmit={handleCreate} className="card p-4 mb-5 space-y-3 fade-up">
          <h2 className="font-semibold text-stone-700 text-sm">New Meetup</h2>

          <div>
            <label className="text-xs text-stone-500 mb-1 block">Title *</label>
            <input className="input" placeholder="Coffee run at Hauz Khas?" value={form.title} onChange={set('title')} required />
          </div>

          <div>
            <label className="text-xs text-stone-500 mb-1 block">Description</label>
            <textarea className="input resize-none" rows={2} placeholder="Casual hang, all welcome..." value={form.description} onChange={set('description')} />
          </div>

          <div>
            <label className="text-xs text-stone-500 mb-1 block">Address / landmark</label>
            <input className="input" placeholder="Outside Blue Tokai, Lado Sarai" value={form.address} onChange={set('address')} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-stone-500 mb-1 block">When *</label>
              <input type="datetime-local" className="input" value={form.time} onChange={set('time')} required />
            </div>
            <div>
              <label className="text-xs text-stone-500 mb-1 block">Max people</label>
              <input type="number" className="input" min={2} max={100} value={form.maxParticipants} onChange={set('maxParticipants')} />
            </div>
          </div>

          <div>
            <label className="text-xs text-stone-500 mb-1 block">Listing expires in (hours)</label>
            <select className="input" value={form.expiresInHours} onChange={set('expiresInHours')}>
              {[2, 4, 6, 12, 24].map(h => <option key={h} value={h}>{h}h</option>)}
            </select>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Creating...' : 'Create Meetup ⚡'}
          </button>
        </form>
      )}

      {/* List */}
      {isLoading ? (
        <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-orange-400" /></div>
      ) : meetups.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">👥</p>
          <p className="text-stone-500 text-sm font-medium">No meetups nearby</p>
          <p className="text-stone-400 text-xs mt-1">Create one and see who shows up!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {meetups.map(m => <MeetupCard key={m._id} meetup={m} />)}
        </div>
      )}
    </div>
  )
}
