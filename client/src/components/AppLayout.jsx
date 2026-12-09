import { useEffect, useRef, useState } from 'react'
import { NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import {
  FiUser, FiHeart, FiMessageCircle, FiCalendar, FiEdit3, FiImage,
} from 'react-icons/fi'
import { api } from '../services/api'

const tabs = [
  { to: '/app/connect', label: 'Connect', Icon: FiHeart },
  { to: '/chat', label: 'Chat', Icon: FiMessageCircle, needsPartner: true },
  { to: '/app/dates', label: 'Dates', Icon: FiCalendar, needsPartner: true },
  { to: '/app/notes', label: 'Notes', Icon: FiEdit3, needsPartner: true },
  { to: '/app/memories', label: 'Memories', Icon: FiImage, needsPartner: true },
  { to: '/app/profile', label: 'Profile', Icon: FiUser },
]

const lockedPaths = ['/app/dates', '/app/notes', '/app/memories']

export default function AppLayout() {
  const location = useLocation()
  const loggedIn = !!localStorage.getItem('cc_token')

  const [connected, setConnected] = useState(undefined) // undefined = check aagudhu
  const [partner, setPartner] = useState(null)
  const [notice, setNotice] = useState('')
  const timer = useRef(null)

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

  useEffect(() => () => clearTimeout(timer.current), [])

  // Login pannala na, login page ku anuppu
  if (!loggedIn) return <Navigate to="/login" replace />

  // Connect aagala, locked page ku URL la poga try pannaa Connect ku thirumbu
  if (connected === false && lockedPaths.includes(location.pathname)) {
    return <Navigate to="/app/connect" replace />
  }

  const showLockedNotice = () => {
    setNotice('Connect with your partner to unlock this')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setNotice(''), 2200)
  }

  const tabBase =
    'flex flex-1 flex-col items-center gap-0.5 rounded-2xl py-1.5 text-[10px] font-semibold transition'

  return (
    <div className="min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:bg-purple-100 sm:p-4">
      <div className="relative w-full h-[100dvh] sm:h-[min(720px,calc(100vh-2rem))] sm:max-w-sm bg-white sm:rounded-[2.5rem] overflow-hidden sm:shadow-2xl flex flex-col">
        <div className="flex-1 overflow-y-auto">
          <Outlet context={{ connected, partner }} />
        </div>

        {notice && (
          <div className="absolute bottom-20 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full bg-gray-900/90 px-4 py-2 text-xs text-white shadow-lg">
            {notice}
          </div>
        )}

        <nav className="shrink-0 border-t border-purple-100 bg-white px-1.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(123,63,242,0.08)] flex">
          {tabs.map(({ to, label, Icon, needsPartner }) => {
            const locked = needsPartner && connected !== true

            if (locked) {
              return (
                <button
                  key={to}
                  type="button"
                  aria-disabled="true"
                  onClick={showLockedNotice}
                  className={`${tabBase} cursor-not-allowed text-gray-300`}
                >
                  <Icon size={20} />
                  {label}
                </button>
              )
            }

            return (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `${tabBase} ${isActive ? 'bg-purple-50 text-[#7B3FF2]' : 'text-gray-500'}`
                }
              >
                <Icon size={20} />
                {label}
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )
}