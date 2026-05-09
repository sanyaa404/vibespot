import { createContext, useContext, useState, useEffect } from 'react'

const LocationContext = createContext(null)

// Default: Hauz Khas, Delhi
const DEFAULT = { lat: 28.5530, lng: 77.2006, city: 'Delhi' }

export function LocationProvider({ children }) {
  const [location, setLocation] = useState(null)
  const [status, setStatus]     = useState('idle') // idle | loading | granted | denied

  const request = () => {
    if (!navigator.geolocation) { setLocation(DEFAULT); setStatus('denied'); return }
    setStatus('loading')
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, city: 'Delhi' })
        setStatus('granted')
      },
      () => { setLocation(DEFAULT); setStatus('denied') },
      { timeout: 8000 }
    )
  }

  useEffect(() => { request() }, [])

  return (
    <LocationContext.Provider value={{ location, status, request }}>
      {children}
    </LocationContext.Provider>
  )
}

export const useLocation_ = () => useContext(LocationContext)
