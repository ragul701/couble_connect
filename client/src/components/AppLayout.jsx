import { useEffect, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  FiUser, FiHeart, FiMessageCircle, FiCalendar, FiEdit3, FiImage,
} from 'react-icons/fi'
import { api } from '../services/api'

const tabs = [
  { to: '/app/connect', label: 'Connect', Icon: FiHeart },
  { to: '/app/chat', label: 'Chat', Icon: FiMessageCircle },
  { to: '/app/dates', label: 'Dates', Icon: FiCalendar },
  { to: '/app/notes', label: 'Notes', Icon: FiEdit3 },
  { to: '/app/memories', label: 'Memories', Icon: FiImage },
  { to: '/app/profile', label: 'Profile', Icon: FiUser },
]

export default function AppLayout() {
  const location = useLocation()
  const loggedIn = !!localStorage.getItem('cc_token')

  const [connected, setConnected] = useState(undefined) // undefined = check aagudhu
  const [partner, setPartner] = useState(null)

  // Ovvoru page maarumbodhum connect status check pannum
  useEffect(() => {
    if (!loggedIn) return
    let active = true

    api('/connect/me')
      .then((d) => {
        if (!active) return
        setConnected(!!d.connected)
        setPartner(d.partner || null)
      })
      .catch(() => active && setConnected(false))

    return () => {
      active = false
    }
  }, [location.pathname, loggedIn])

  // Login pannala na, login page ku anuppu
  if (!loggedIn) return <Navigate to="/login" replace />

  return (
    <div className="min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:bg-purple-100 sm:p-4">
      <div className="relative w-full h-[100dvh] sm:h-[min(720px,calc(100vh-2rem))] sm:max-w-sm bg-white sm:rounded-[2.5rem] overflow-hidden sm:shadow-2xl flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <Outlet context={{ connected, partner }} />
        </div>

        <nav className="shrink-0 border-t border-gray-200 bg-white px-1 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] shadow-[0_-4px_14px_rgba(0,0,0,0.06)] flex">
          {tabs.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[9px] font-semibold transition sm:py-1.5 sm:text-[10px] ${
                  isActive ? 'bg-blue-50 text-blue-800' : 'text-gray-700'
                }`
              }
            >
              <Icon className="h-[17px] w-[17px] sm:h-[19px] sm:w-[19px]" />
              <span className="max-w-full truncate">{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  )
}