import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiUser, FiShare2, FiShield, FiBell, FiCheck, FiX, FiMessageCircle, FiHeart, FiClock,
} from 'react-icons/fi'
import { api } from '../services/api'
import { enablePush, pushState } from '../services/push'
import TabHeader from '../components/TabHeader'

const getMe = () => {
  try {
    return JSON.parse(localStorage.getItem('cc_user')) || {}
  } catch {
    return {}
  }
}

const iconBubble =
  'mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-[#7B3FF2] via-[#A66CFF] to-[#F06BA8] text-white shadow-xl rotate-6'

function Connect() {
  const navigate = useNavigate()
  const myName = getMe().username || 'Your partner'

  const [connected, setConnected] = useState(undefined) // undefined loading, null no, string partner
  const [partner, setPartner] = useState('')
  const [status, setStatus] = useState('input') // input | waiting
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [inviteLink, setInviteLink] = useState('')
  const [token, setToken] = useState('')
  const [notified, setNotified] = useState(false)
  const [loading, setLoading] = useState(false)
  const [incoming, setIncoming] = useState([])
  const [notif, setNotif] = useState(pushState())

  // Already connected-ah?
  useEffect(() => {
    api('/connect/me')
      .then((d) => setConnected(d.connected ? d.partner : null))
      .catch(() => setConnected(null))
  }, [])

  // Permission munnadiye kuduthirundha, indha device-ah thirumba save pannum
  useEffect(() => {
    if (pushState() === 'granted') enablePush().catch(() => {})
  }, [])

  // Enakku vandha requests
  useEffect(() => {
    if (connected !== null || status !== 'input') return
    let active = true

    const load = () =>
      api('/connect/incoming')
        .then((list) => active && setIncoming(list))
        .catch(() => {})

    load()
    const timer = setInterval(load, 5000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [connected, status])

  // Partner accept pannittana nu paakkum
  useEffect(() => {
    if (status !== 'waiting' || !token) return

    const timer = setInterval(async () => {
      try {
        const data = await api(`/connect/status/${token}`)
        if (data.status === 'accepted') {
          clearInterval(timer)
          navigate('/chat', { replace: true })
        } else if (data.status === 'declined') {
          clearInterval(timer)
          setStatus('input')
          setError('Your partner declined the request')
        }
      } catch {
        /* adutha thadava try pannum */
      }
    }, 3000)

    return () => clearInterval(timer)
  }, [status, token, navigate])

  const turnOnNotifications = async () => {
    setError('')
    try {
      await enablePush()
      setNotif('granted')
    } catch (err) {
      setNotif(pushState())
      setError(err.message)
    }
  }

  const sendRequest = async (useUsername) => {
    const username = partner.trim()
    if (useUsername && !username) {
      setError("Please enter your partner's username")
      return
    }

    setError('')
    setLoading(true)
    try {
      const data = await api('/connect/request', {
        method: 'POST',
        body: useUsername ? { username } : {},
      })
      setInviteLink(data.link)
      setToken(data.token)
      setNotified(!!data.notified)
      if (data.partner) setPartner(data.partner)
      setStatus('waiting')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const respondIncoming = async (item, action) => {
    try {
      await api(`/connect/invite/${item.token}/${action}`, { method: 'POST' })
      if (action === 'accept') {
        navigate('/chat', { replace: true })
      } else {
        setIncoming((prev) => prev.filter((i) => i.token !== item.token))
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const shareInvite = async () => {
    const msg = `${myName} invited you to Couple Connect, a private space just for two. Join here: ${inviteLink}`
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Couple Connect', text: msg })
      } else {
        await navigator.clipboard.writeText(msg)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      }
    } catch {
      /* user cancelled */
    }
  }

  // Loading
  if (connected === undefined) {
    return (
      <TabHeader title="Connect" subtitle="Checking your connection...">
        <div className={iconBubble}><FiHeart size={34} /></div>
      </TabHeader>
    )
  }

  // Already connected
  if (connected) {
    return (
      <>
        <TabHeader title="You're connected" subtitle={`You and ${connected} share a private space.`}>
          <div className={iconBubble}><FiHeart size={34} /></div>
        </TabHeader>
        <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-7 pb-8">
          <p className="text-center text-sm text-gray-600">
            Your private chat with <span className="font-bold text-gray-900">{connected}</span> is ready.
          </p>
          <button
            onClick={() => navigate('/chat')}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
          >
            <FiMessageCircle size={18} />
            Open chat
          </button>
        </div>
      </>
    )
  }

  return (
    <>
      <TabHeader
        title={status === 'input' ? 'Connect with your partner' : 'Request sent'}
        subtitle={
          status === 'input'
            ? 'Once they accept, your private chat for two begins.'
            : 'Waiting for your partner to accept.'
        }
      >
        <div className={iconBubble}>
          {status === 'input' ? <FiHeart size={34} /> : <FiClock size={34} />}
        </div>
      </TabHeader>

      <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-7 pb-8">
        {status === 'input' ? (
          <>
            {incoming.map((item) => (
              <div key={item.token} className="mb-4 rounded-2xl border border-purple-200 bg-purple-50 p-4">
                <p className="text-sm font-semibold text-gray-900">
                  {item.fromName} wants to connect with you
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => respondIncoming(item, 'decline')}
                    className="flex-1 flex items-center justify-center gap-1 rounded-full border border-gray-300 bg-white py-2 text-sm font-medium text-gray-700"
                  >
                    <FiX size={15} /> Decline
                  </button>
                  <button
                    onClick={() => respondIncoming(item, 'accept')}
                    className="flex-1 flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-2 text-sm font-semibold text-white"
                  >
                    <FiCheck size={15} /> Accept
                  </button>
                </div>
              </div>
            ))}

            {notif === 'default' && (
              <button
                onClick={turnOnNotifications}
                className="mb-4 w-full flex items-center justify-center gap-2 rounded-full border border-purple-200 bg-purple-50 py-2.5 text-sm font-medium text-purple-700"
              >
                <FiBell size={16} /> Turn on notifications to get requests
              </button>
            )}
            {notif === 'denied' && (
              <p className="mb-4 rounded-xl bg-yellow-50 px-3 py-2 text-center text-xs text-yellow-800">
                Notifications are blocked. Allow them in browser settings to get request popups.
              </p>
            )}

            <label className="text-sm font-semibold text-gray-800">Partner's username</label>
            <div className="relative mt-2">
              <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" size={18} />
              <input
                type="text"
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendRequest(true)}
                placeholder="Enter your partner's username"
                className="w-full rounded-full border border-gray-200 pl-11 pr-5 py-3 text-sm outline-none focus:border-purple-500"
              />
            </div>

            {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

            <button
              onClick={() => sendRequest(true)}
              disabled={loading}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send Request'}
            </button>

            <button
              onClick={() => sendRequest(false)}
              disabled={loading}
              className="mt-3 w-full text-xs font-medium text-purple-700"
            >
              Partner doesn't have the app yet? Get an invite link
            </button>

            <p className="mt-6 flex items-center justify-center gap-1 text-[11px] text-gray-500 text-center">
              <FiShield size={12} className="shrink-0" />
              You can be connected to one partner at a time.
            </p>
          </>
        ) : (
          <>
            {partner ? (
              <p className="text-center text-sm text-gray-600">
                {notified ? (
                  <>
                    A request popup was sent to{' '}
                    <span className="font-bold text-gray-900">{partner}</span>. When they tap
                    Accept, your chat opens automatically.
                  </>
                ) : (
                  <>
                    <span className="font-bold text-gray-900">{partner}</span> hasn't turned on
                    notifications yet. Send them your invite link below, or ask them to open the
                    app.
                  </>
                )}
              </p>
            ) : (
              <p className="text-center text-sm text-gray-600">
                Send this invite link to your partner. When they tap Accept, your chat opens
                automatically.
              </p>
            )}

            <button
              onClick={shareInvite}
              className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
            >
              <FiShare2 size={16} />
              {copied ? 'Invite copied!' : 'Share Invite Link'}
            </button>

            <p className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              Waiting for your partner...
            </p>

            <button
              onClick={() => setStatus('input')}
              className="mt-6 w-full text-sm font-medium text-gray-500"
            >
              Cancel request
            </button>
          </>
        )}
      </div>
    </>
  )
}

export default Connect