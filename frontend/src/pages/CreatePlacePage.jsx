import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from 'react-query'
import { useLocation_ } from '../context/LocationContext'
import api from '../utils/api'
import VibeChip from '../components/ui/VibeChip'
import { ImagePlus, X, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'

const CATEGORIES = ['cafe', 'restaurant', 'bar', 'park', 'market', 'gym', 'library', 'other']
const CAT_EMOJI  = { cafe:'☕', restaurant:'🍽️', bar:'🍻', park:'🌳', market:'🛍️', gym:'💪', library:'📚', other:'📍' }

export default function CreatePlacePage() {
  const navigate = useNavigate()
  const { location } = useLocation_()
  const fileRef = useRef()

  const [form, setForm] = useState({
    name: '', description: '', address: '', category: 'cafe', city: 'Delhi',
  })
  const [images, setImages]     = useState([])
  const [previews, setPreviews] = useState([])
  const [selVibes, setVibes]    = useState([])
  const [useMyLoc, setUseMyLoc] = useState(true)
  const [manualLat, setManualLat] = useState('')
  const [manualLng, setManualLng] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const { data: vibes = [] } = useQuery('vibes', () => api.get('/vibes').then(r => r.data))

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleFiles = e => {
    const files = Array.from(e.target.files).slice(0, 6 - images.length)
    setImages(prev => [...prev, ...files].slice(0, 6))
    setPreviews(prev => [...prev, ...files.map(f => URL.createObjectURL(f))].slice(0, 6))
  }

  const handleSubmit = async e => {
    e.preventDefault()
    const lat = useMyLoc ? location?.lat : parseFloat(manualLat)
    const lng = useMyLoc ? location?.lng : parseFloat(manualLng)
    if (!lat || !lng) { toast.error('Location required'); return }

    setSubmitting(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      fd.append('lat', lat)
      fd.append('lng', lng)
      fd.append('vibes', JSON.stringify(selVibes))
      images.forEach(f => fd.append('images', f))

      const { data } = await api.post('/places', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Place added! 🎉')
      navigate(`/places/${data._id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create place')
    } finally { setSubmitting(false) }
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      <h1 className="text-2xl font-display text-stone-900 mb-1">Add a place</h1>
      <p className="text-xs text-stone-400 mb-5">Put a hidden gem on the map 💎</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Name */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-1 block">Place name *</label>
          <input className="input" placeholder="Blue Tokai Coffee, Lado Sarai" value={form.name} onChange={set('name')} required />
        </div>

        {/* Category */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-2 block">Category</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button key={c} type="button" onClick={() => setForm(f => ({ ...f, category: c }))}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all capitalize flex items-center gap-1.5 ${
                  form.category === c
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-white text-stone-500 border-cream-300 hover:bg-cream-100'
                }`}>
                {CAT_EMOJI[c]} {c}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-1 block">Description</label>
          <textarea className="input resize-none" rows={3} placeholder="What makes this place worth visiting?"
            value={form.description} onChange={set('description')} maxLength={500} />
        </div>

        {/* Address */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-1 block">Address</label>
          <input className="input" placeholder="Shop 4, Hauz Khas Village, Delhi" value={form.address} onChange={set('address')} />
        </div>

        {/* Location */}
        <div className="card p-3.5">
          <label className="text-xs font-semibold text-stone-500 mb-2 block">Location</label>
          <div className="flex items-center gap-2 mb-2">
            <button type="button" onClick={() => setUseMyLoc(true)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${useMyLoc ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-stone-500 border-cream-300'}`}>
              📍 Use my location
            </button>
            <button type="button" onClick={() => setUseMyLoc(false)}
              className={`text-xs px-3 py-1.5 rounded-full border transition-all ${!useMyLoc ? 'bg-orange-500 text-white border-orange-500' : 'bg-white text-stone-500 border-cream-300'}`}>
              Manual
            </button>
          </div>
          {useMyLoc ? (
            <p className="text-xs text-stone-400">
              {location ? `${location.lat.toFixed(5)}, ${location.lng.toFixed(5)}` : 'Fetching...'}
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <input className="input" placeholder="Latitude" value={manualLat} onChange={e => setManualLat(e.target.value)} />
              <input className="input" placeholder="Longitude" value={manualLng} onChange={e => setManualLng(e.target.value)} />
            </div>
          )}
        </div>

        {/* Images */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-2 block">Photos (up to 6)</label>
          <div className="flex gap-2 flex-wrap">
            {previews.map((src, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => { setImages(p => p.filter((_,j)=>j!==i)); setPreviews(p => p.filter((_,j)=>j!==i)) }}
                  className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 text-white"><X size={10} /></button>
              </div>
            ))}
            {previews.length < 6 && (
              <button type="button" onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-xl border-2 border-dashed border-cream-300 flex flex-col items-center justify-center text-stone-400 hover:border-orange-300 hover:text-orange-400 transition-colors">
                <ImagePlus size={20} /><span className="text-[10px] mt-1">Add</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
        </div>

        {/* Vibes */}
        <div>
          <label className="text-xs font-semibold text-stone-500 mb-2 block">Initial vibes</label>
          <div className="flex flex-wrap gap-1.5">
            {vibes.map(v => (
              <VibeChip key={v._id} vibe={v} active={selVibes.includes(v._id)}
                onClick={() => setVibes(s => s.includes(v._id) ? s.filter(x=>x!==v._id) : [...s, v._id])} />
            ))}
          </div>
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-base">
          {submitting ? 'Adding...' : 'Add place 📍'}
        </button>
      </form>
    </div>
  )
}
