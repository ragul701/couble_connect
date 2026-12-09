import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiUser, FiHeart, FiMessageCircle, FiCalendar, FiSettings } from 'react-icons/fi'
import { api } from '../services/api'
import TabHeader from '../components/TabHeader'
import { MaleAvatar, FemaleAvatar } from '../components/Avatars'

const getSaved = () => {
  try {
    return JSON.parse(localStorage.getItem('cc_user')) || {}
  } catch {
    return {}
  }
}

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-purple-50 text-[#7B3FF2]">
        <Icon size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] text-gray-400">{label}</p>
        <p className="truncate text-sm font-semibold text-gray-900">{value}</p>
      </div>
    </div>
  )
}

function Profile() {
  const navigate = useNavigate()
  const [me, setMe] = useState(getSaved())
  const [partner, setPartner] = useState(undefined) // undefined = loading, null = not connected

  useEffect(() => {
    api('/profile')
      .then((d) => setMe(d.user))
      .catch(() => {})

    api('/connect/me')
      .then((d) => setPartner(d.connected ? d.partner : null))
      .catch(() => setPartner(null))
  }, [])

  const Avatar = me.gender === 'Female' ? FemaleAvatar : MaleAvatar
  const since = me.createdAt
    ? new Date(me.createdAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
    : '-'

  return (
    <>
      <TabHeader
        title={me.username || 'Your profile'}
        subtitle="Your Couple Connect profile"
        right={
          <button
            onClick={() => navigate('/app/settings')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white backdrop-blur-sm"
          >
            <FiSettings size={18} />
          </button>
        }
      >
        <div className="mx-auto h-24 w-24 overflow-hidden rounded-full bg-[#E6DBFF] ring-4 ring-white/90 shadow-xl">
          <Avatar />
        </div>
      </TabHeader>

      <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-7 pb-8 space-y-3">
        <Row icon={FiUser} label="Username" value={me.username || '-'} />
        <Row icon={FiUser} label="Gender" value={me.gender || '-'} />
        <Row icon={FiCalendar} label="Member since" value={since} />
        <Row
          icon={FiHeart}
          label="Partner"
          value={partner === undefined ? 'Loading...' : partner ? partner : 'Not connected yet'}
        />

        {partner ? (
          <button
            onClick={() => navigate('/chat')}
            className="mt-2 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
          >
            <FiMessageCircle size={18} />
            Open chat
          </button>
        ) : (
          partner === null && (
            <button
              onClick={() => navigate('/app/connect')}
              className="mt-2 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
            >
              Connect with your partner
            </button>
          )
        )}
      </div>
    </>
  )
}

export default Profile