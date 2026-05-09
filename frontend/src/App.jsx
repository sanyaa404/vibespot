import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { LocationProvider } from './context/LocationContext'
import Layout from './components/layout/Layout'
import FeedPage from './pages/FeedPage'
import PlacesPage from './pages/PlacesPage'
import PlaceDetailPage from './pages/PlaceDetailPage'
import MeetupsPage from './pages/MeetupsPage'
import ProfilePage from './pages/ProfilePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CreatePostPage from './pages/CreatePostPage'
import CreatePlacePage from './pages/CreatePlacePage'
import UserProfilePage from './pages/UserProfilePage'

function PrivateRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" /></div>
  return user ? children : <Navigate to="/login" replace />
}

function PublicOnlyRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return null
  return !user ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <LocationProvider>
        <Routes>
          <Route path="/login"    element={<PublicOnlyRoute><LoginPage /></PublicOnlyRoute>} />
          <Route path="/register" element={<PublicOnlyRoute><RegisterPage /></PublicOnlyRoute>} />
          <Route path="/" element={<Layout />}>
            <Route index             element={<FeedPage />} />
            <Route path="places"     element={<PlacesPage />} />
            <Route path="places/new" element={<PrivateRoute><CreatePlacePage /></PrivateRoute>} />
            <Route path="places/:id" element={<PlaceDetailPage />} />
            <Route path="meetups"    element={<MeetupsPage />} />
            <Route path="post/new"   element={<PrivateRoute><CreatePostPage /></PrivateRoute>} />
            <Route path="profile"    element={<PrivateRoute><ProfilePage /></PrivateRoute>} />
            <Route path="users/:id"  element={<UserProfilePage />} />
          </Route>
        </Routes>
      </LocationProvider>
    </AuthProvider>
  )
}
