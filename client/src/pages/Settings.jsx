import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiBell, FiDownload, FiLock, FiLogOut, FiSettings } from 'react-icons/fi'
import { enablePush, pushState } from '../services/push'
import TabHeader from '../components/TabHeader'

function Row({ icon: Icon, title, subtitle, action, danger }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-gray-100 bg-white px-4 py-3 shadow-sm">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
          danger ? 'bg-red-50 text-red-500' : 'bg-purple-50 text-[#7B3FF2]'
        }`}
      >
        <Icon size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${danger ? 'text-red-500' : 'text-gray-900'}`}>{title}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

const pillBtn =
  'shrink-0 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] px-4 py-1.5 text-xs font-semibold text-white'

function Settings() {
  const navigate = useNavigate()
  const [notif, setNotif] = useState(pushState())
  const [message, setMessage] = useState('')
  const [installEvent, setInstallEvent] = useState(null)
  const installed = window.matchMedia?.('(display-mode: standalone)').matches

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallEvent(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const turnOn = async () => {
    setMessage('')
    try {
      await enablePush()
      setNotif('granted')
    } catch (err) {
      setNotif(pushState())
      setMessage(err.message)
    }
  }

  const install = async () => {
    if (installEvent) {
      installEvent.prompt()
      await installEvent.userChoice
      setInstallEvent(null)
    } else {
      setMessage('Browser menu (⋮) la "Add to Home screen" / "Install app" nokkunga.')
    }
  }

  const signOut = () => {
    if (!window.confirm('Sign out from this device?')) return
    localStorage.removeItem('cc_token')
    localStorage.removeItem('cc_user')
    navigate('/login', { replace: true })
  }

  const notifSubtitle = {
    granted: 'On for this device',
    default: 'Get a popup when your partner sends a request',
    denied: 'Blocked. Allow it in browser settings',
    unsupported: 'Not supported on this device',
  }[notif]

  return (
    <>
      <TabHeader
        title="Settings"
        subtitle="Manage your app and account"
        left={
          <button
            onClick={() => navigate('/app/profile')}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 border border-white/20 text-white backdrop-blur-sm"
          >
            <FiArrowLeft size={18} />
          </button>
        }
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 border border-white/20 text-white backdrop-blur-sm">
          <FiSettings size={28} />
        </div>
      </TabHeader>

      <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-7 pb-8 space-y-3">
        <Row
          icon={FiBell}
          title="Notifications"
          subtitle={notifSubtitle}
          action={notif === 'default' && <button onClick={turnOn} className={pillBtn}>Turn on</button>}
        />

        <Row
          icon={FiDownload}
          title="Install app"
          subtitle={installed ? 'Already installed on this device' : 'Add Couple Connect to your home screen'}
          action={!installed && <button onClick={install} className={pillBtn}>Install</button>}
        />

        <Row
          icon={FiLock}
          title="Privacy"
          subtitle="Messages are encrypted before they are stored"
        />

        {message && (
          <p className="rounded-xl bg-purple-50 px-3 py-2 text-center text-xs text-purple-700">{message}</p>
        )}

        <button onClick={signOut} className="w-full text-left">
          <Row icon={FiLogOut} title="Sign out" subtitle="Log out from this device" danger />
        </button>
      </div>
    </>
  )
}

export default Settings