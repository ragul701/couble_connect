import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiMail, FiShare2, FiShield } from 'react-icons/fi'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^\+?[0-9]{10,13}$/

const getMe = () => {
  try {
    return JSON.parse(localStorage.getItem('cc_user')) || {}
  } catch {
    return {}
  }
}

function Connect() {
  const navigate = useNavigate()
  const me = getMe()
  const myName = me.username || 'Your partner'

  const [partner, setPartner] = useState('')
  const [status, setStatus] = useState('input') // input | waiting
  const [error, setError] = useState('')
  const [showPopup, setShowPopup] = useState(false)
  const [copied, setCopied] = useState(false)
  const [inviteLink, setInviteLink] = useState('')
  const [loading, setLoading] = useState(false)

  const sendRequest = async () => {
    const value = partner.trim()
    const cleaned = value.replace(/[\s-]/g, '')

    if (!value) {
      setError("Please enter your partner's email or phone number")
      return
    }
    if (!EMAIL_RE.test(value) && !PHONE_RE.test(cleaned)) {
      setError('Enter a valid email address or phone number')
      return
    }
    if (me.contact && me.contact.trim().toLowerCase() === value.toLowerCase()) {
      setError("You can't send a request to yourself")
      return
    }

    const contact = EMAIL_RE.test(value) ? value : cleaned
    setError('')
    setLoading(true)

    try {
      const data = await api('/connect/request', {
        method: 'POST',
        body: { contact },
      })
      setPartner(contact)
      setInviteLink(data.link)
      setStatus('waiting')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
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

  const accept = () => navigate('/chat', { state: { partner } })

  const decline = () => {
    setShowPopup(false)
    setStatus('input')
    setError("Your request wasn't accepted")
  }

  const popup = showPopup && (
    <div className="absolute inset-0 z-30 bg-black/50 flex items-center justify-center p-6">
      <div className="w-full bg-white rounded-3xl p-6 text-center shadow-2xl">
        <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-[#7B3FF2] to-[#A66CFF] flex items-center justify-center text-white text-2xl font-bold">
          {myName[0]?.toUpperCase()}
        </div>
        <h3 className="mt-4 text-lg font-bold text-gray-900">
          {myName} wants to connect with you
        </h3>
        <p className="mt-2 text-xs text-gray-500">
          Accepting starts a private chat between just the two of you.
        </p>
        <div className="mt-5 flex gap-3">
          <button
            onClick={decline}
            className="flex-1 rounded-full border border-gray-300 py-3 text-sm font-medium text-gray-700"
          >
            Decline
          </button>
          <button
            onClick={accept}
            className="flex-1 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-sm font-semibold text-white shadow-md"
          >
            Accept
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <AuthLayout
      title={status === 'input' ? 'Connect with your partner' : 'Request sent'}
      subtitle={
        status === 'input'
          ? 'Once they accept, your private chat for two begins.'
          : 'Waiting for your partner to accept.'
      }
      badge={status === 'input' ? 'Only one partner at a time' : 'Expires in 48 hours'}
      waiting={status === 'waiting'}
      onBack={() => navigate('/')}
      overlay={popup}
    >
      {status === 'input' ? (
        <>
          <label className="text-sm font-semibold text-gray-800">Partner's email or phone</label>
          <div className="relative mt-2">
            <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" size={18} />
            <input
              type="text"
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendRequest()}
              placeholder="name@email.com or phone number"
              className="w-full rounded-full border border-gray-200 pl-11 pr-5 py-3 text-sm outline-none focus:border-purple-500"
            />
          </div>

          {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

          <button
            onClick={sendRequest}
            disabled={loading}
            className="mt-5 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Send Request'}
          </button>

          <p className="mt-auto pt-6 flex items-center justify-center gap-1 text-[11px] text-gray-500 text-center">
            <FiShield size={12} className="shrink-0" />
            You can be connected to one partner at a time.
          </p>
        </>
      ) : (
        <>
          <p className="text-center text-sm text-gray-600">
            If <span className="font-bold text-gray-900">{partner}</span> is on Couple
            Connect, they'll be notified right away. If not, share your invite link.
          </p>

          <button
            onClick={shareInvite}
            className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
          >
            <FiShare2 size={16} />
            {copied ? 'Invite copied!' : 'Share Invite Link'}
          </button>

          <button
            onClick={() => setShowPopup(true)}
            className="mt-3 w-full rounded-full border border-purple-200 bg-purple-50 py-3 text-sm font-medium text-purple-700"
          >
            Demo: switch to partner's phone
          </button>

          <button
            onClick={() => setStatus('input')}
            className="mt-auto pt-6 w-full text-sm font-medium text-gray-500"
          >
            Cancel request
          </button>
        </>
      )}
    </AuthLayout>
  )
}

export default Connect