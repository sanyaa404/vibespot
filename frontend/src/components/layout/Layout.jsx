import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { MapPin, Compass, Users, User, PlusCircle, LogOut } from 'lucide-react'
import clsx from 'clsx'

const navItems = [
  { to: '/',        icon: Compass,  label: 'Feed'    },
  { to: '/places',  icon: MapPin,   label: 'Places'  },
  { to: '/meetups', icon: Users,    label: 'Meetups' },
]

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="min-h-dvh flex flex-col bg-cream-50">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-cream-50/90 backdrop-blur-md border-b border-cream-200">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <span className="font-display text-2xl text-stone-900 tracking-tight">
            vibe<span className="text-orange-500">SPOT</span>
          </span>
          <div className="flex items-center gap-1">
            {user ? (
              <>
                <button
                  onClick={() => navigate('/post/new')}
                  className="flex items-center gap-1.5 btn-primary text-xs px-3 py-2"
                >
                  <PlusCircle size={14} /> Post
                </button>
                <button onClick={() => navigate('/profile')} className="btn-ghost p-2">
                  <User size={18} />
                </button>
                <button onClick={handleLogout} className="btn-ghost p-2 text-stone-400">
                  <LogOut size={16} />
                </button>
              </>
            ) : (
              <button onClick={() => navigate('/login')} className="btn-primary text-xs px-4 py-2">
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6 pb-24">
        <Outlet />
      </main>

      {/* Bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-cream-200">
        <div className="max-w-2xl mx-auto flex">
          {navItems.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                clsx(
                  'flex-1 flex flex-col items-center gap-0.5 py-3 text-[10px] font-medium transition-colors',
                  isActive ? 'text-orange-500' : 'text-stone-400 hover:text-stone-600'
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
                  {label}
                </>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
