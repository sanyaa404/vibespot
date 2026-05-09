import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'
import { Eye, EyeOff } from 'lucide-react'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm]       = useState({ username: '', email: '', password: '' })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async e => {
    e.preventDefault()
    if (form.password.length < 6) { toast.error('Password must be 6+ characters'); return }
    setLoading(true)
    try {
      await register(form.username, form.email, form.password)
      toast.success('Account created! Welcome 🎉')
      navigate('/')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-dvh bg-cream-50 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="font-display text-4xl text-stone-900 mb-1">
            vibe<span className="text-orange-500">SPOT</span>
          </h1>
          <p className="text-stone-400 text-sm">drop your first vibe today</p>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-stone-800 text-lg mb-5">Create account</h2>

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="text-xs text-stone-500 font-medium mb-1 block">Username</label>
              <input
                className="input" placeholder="yourusername"
                value={form.username} onChange={set('username')}
                required minLength={3} maxLength={24}
                pattern="[a-zA-Z0-9_]+"
                title="Letters, numbers, underscores only"
              />
              <p className="text-[10px] text-stone-400 mt-0.5">Letters, numbers, _ only</p>
            </div>

            <div>
              <label className="text-xs text-stone-500 font-medium mb-1 block">Email</label>
              <input
                type="email" className="input" placeholder="you@example.com"
                value={form.email} onChange={set('email')} required autoComplete="email"
              />
            </div>

            <div>
              <label className="text-xs text-stone-500 font-medium mb-1 block">Password</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'} className="input pr-10"
                  placeholder="6+ characters" value={form.password} onChange={set('password')}
                  required minLength={6} autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-1">
              {loading ? 'Creating...' : 'Create account →'}
            </button>
          </form>

          <p className="text-center text-xs text-stone-400 mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-orange-500 font-medium hover:underline">Sign in</Link>
          </p>
        </div>

        <p className="text-center text-[10px] text-stone-300 mt-4">
          No fake reviews. No incentivized posts. Just vibes.
        </p>
      </div>
    </div>
  )
}
