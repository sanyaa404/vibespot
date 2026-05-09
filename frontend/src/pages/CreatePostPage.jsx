import { useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useQuery } from 'react-query'
import { useLocation_ } from '../context/LocationContext'
import api from '../utils/api'
import VibeChip from '../components/ui/VibeChip'
import StarRating from '../components/ui/StarRating'
import { ImagePlus, X, PlusCircle, MinusCircle, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import clsx from 'clsx'

export default function CreatePostPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const { location } = useLocation_()

  const placeId   = params.get('placeId')
  const placeName = params.get('placeName')

  const [text, setText]           = useState('')
  const [images, setImages]       = useState([])  // File objects
  const [previews, setPreviews]   = useState([])
  const [selectedVibes, setVibes] = useState([])
  const [rating, setRating]       = useState(0)
  const [expiresIn, setExpires]   = useState('')
  const [hasPoll, setHasPoll]     = useState(false)
  const [pollQ, setPollQ]         = useState('')
  const [pollOpts, setPollOpts]   = useState(['', ''])
  const [submitting, setSubmitting] = useState(false)
  const fileRef = useRef()

  const { data: vibes = [] } = useQuery('vibes', () => api.get('/vibes').then(r => r.data))

  const handleFiles = (e) => {
    const files = Array.from(e.target.files).slice(0, 4)
    setImages(prev => [...prev, ...files].slice(0, 4))
    const urls = files.map(f => URL.createObjectURL(f))
    setPreviews(prev => [...prev, ...urls].slice(0, 4))
  }

  const removeImage = (i) => {
    setImages(p => p.filter((_, idx) => idx !== i))
    setPreviews(p => p.filter((_, idx) => idx !== i))
  }

  const toggleVibe = (id) => setVibes(v => v.includes(id) ? v.filter(x => x !== id) : [...v, id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!text && images.length === 0) { toast.error('Add some text or an image'); return }
    if (!location) { toast.error('Location required'); return }
    setSubmitting(true)

    try {
      const fd = new FormData()
      fd.append('text', text)
      fd.append('lat',  location.lat)
      fd.append('lng',  location.lng)
      fd.append('city', location.city || 'Delhi')
      if (placeId)  fd.append('placeId', placeId)
      if (rating)   fd.append('rating', rating)
      if (expiresIn) fd.append('expiresIn', expiresIn)
      fd.append('vibes', JSON.stringify(selectedVibes))
      images.forEach(f => fd.append('images', f))

      if (hasPoll && pollQ && pollOpts.filter(Boolean).length >= 2) {
        fd.append('pollQuestion', pollQ)
        fd.append('pollOptions', JSON.stringify(pollOpts.filter(Boolean)))
      }

      await api.post('/posts', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Post dropped! 🗺️')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post')
    } finally { setSubmitting(false) }
  }

  return (
    <div>
      <button onClick={() => navigate(-1)} className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-700 mb-4">
        <ArrowLeft size={16} /> Back
      </button>

      <h1 className="text-2xl font-display text-stone-900 mb-1">Drop a post</h1>
      {placeName && (
        <p className="text-sm text-orange-500 font-medium mb-4">📍 {decodeURIComponent(placeName)}</p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Text */}
        <div>
          <textarea
            className="input resize-none text-base"
            rows={4}
            placeholder="What's the vibe here? Be raw, be real..."
            value={text}
            onChange={e => setText(e.target.value)}
            maxLength={500}
          />
          <p className="text-[10px] text-stone-400 text-right mt-0.5">{text.length}/500</p>
        </div>

        {/* Images */}
        <div>
          <p className="text-xs font-semibold text-stone-500 mb-2">Photos (up to 4)</p>
          <div className="flex gap-2 flex-wrap">
            {previews.map((src, i) => (
              <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden">
                <img src={src} alt="" className="w-full h-full object-cover" />
                <button type="button" onClick={() => removeImage(i)}
                  className="absolute top-0.5 right-0.5 bg-black/60 rounded-full p-0.5 text-white">
                  <X size={10} />
                </button>
              </div>
            ))}
            {previews.length < 4 && (
              <button type="button" onClick={() => fileRef.current?.click()}
                className="w-20 h-20 rounded-xl border-2 border-dashed border-cream-300 flex flex-col items-center justify-center text-stone-400 hover:border-orange-300 hover:text-orange-400 transition-colors">
                <ImagePlus size={20} />
                <span className="text-[10px] mt-1">Add</span>
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handleFiles} />
        </div>

        {/* Vibes */}
        <div>
          <p className="text-xs font-semibold text-stone-500 mb-2">Vibes (pick any)</p>
          <div className="flex flex-wrap gap-1.5">
            {vibes.map(v => (
              <VibeChip key={v._id} vibe={v} active={selectedVibes.includes(v._id)}
                onClick={() => toggleVibe(v._id)} size="sm" />
            ))}
          </div>
        </div>

        {/* Rating */}
        <div>
          <p className="text-xs font-semibold text-stone-500 mb-2">Your rating (optional)</p>
          <StarRating value={rating} onChange={setRating} size={24} />
        </div>

        {/* Expiry */}
        <div>
          <p className="text-xs font-semibold text-stone-500 mb-2">Post expires in (optional)</p>
          <select className="input" value={expiresIn} onChange={e => setExpires(e.target.value)}>
            <option value="">Never</option>
            <option value="6">6 hours</option>
            <option value="24">24 hours</option>
            <option value="72">3 days</option>
          </select>
        </div>

        {/* Poll */}
        <div>
          <button type="button" onClick={() => setHasPoll(!hasPoll)}
            className="flex items-center gap-1.5 text-xs text-stone-500 hover:text-orange-500 transition-colors">
            {hasPoll ? <MinusCircle size={14} /> : <PlusCircle size={14} />}
            {hasPoll ? 'Remove poll' : 'Add a poll'}
          </button>

          {hasPoll && (
            <div className="mt-3 space-y-2 card p-3.5 fade-up">
              <input className="input" placeholder="Poll question..." value={pollQ} onChange={e => setPollQ(e.target.value)} />
              {pollOpts.map((opt, i) => (
                <div key={i} className="flex gap-2">
                  <input className="input flex-1" placeholder={`Option ${i + 1}`}
                    value={opt} onChange={e => setPollOpts(o => o.map((x, j) => j === i ? e.target.value : x))} />
                  {pollOpts.length > 2 && (
                    <button type="button" onClick={() => setPollOpts(o => o.filter((_, j) => j !== i))}
                      className="text-stone-400 hover:text-rose-400"><X size={16} /></button>
                  )}
                </div>
              ))}
              {pollOpts.length < 4 && (
                <button type="button" onClick={() => setPollOpts(o => [...o, ''])}
                  className="text-xs text-orange-500 flex items-center gap-1 hover:underline">
                  <PlusCircle size={12} /> Add option
                </button>
              )}
            </div>
          )}
        </div>

        <button type="submit" disabled={submitting} className="btn-primary w-full py-3 text-base">
          {submitting ? 'Posting...' : 'Drop it 📍'}
        </button>
      </form>
    </div>
  )
}
