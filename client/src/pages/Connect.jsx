
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiHeart, FiClock, FiShare2, FiShield } from 'react-icons/fi'
import { api } from '../services/api'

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="relative w-full max-w-sm min-h-[640px] bg-[#F4F0FB] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col px-6 pt-10 pb-8">

        <button
          onClick={() => navigate('/')}
          className="w-9 h-9 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center"
        >
          <FiArrowLeft size={18} />
        </button>

        <div className="flex-1 flex items-center justify-center py-6">
          <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-[#7B3FF2] via-[#A66CFF] to-[#5ec8f2] flex items-center justify-center shadow-xl rotate-6">
            {status === 'input' ? (
              <FiHeart size={64} className="text-white" />
            ) : (
              <FiClock size={64} className="text-white" />
            )}
          </div>
        </div>

        {status === 'input' ? (
          <>
            <h2 className="text-center text-xl font-bold text-gray-900">
              Connect with your partner
            </h2>
            <p className="text-center text-xs text-gray-500 mt-2 px-2">
              Enter your partner's email or phone number. Once they accept,
              your private chat for two will begin.
            </p>

            <input
              type="text"
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendRequest()}
              placeholder="Partner's email or phone number"
              className="mt-6 w-full rounded-full bg-[#E9E1F7] px-5 py-3 text-sm outline-none"
            />

            {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

            <button
              onClick={sendRequest}
              disabled={loading}
              className="mt-5 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md disabled:opacity-60"
            >
              {loading ? 'Sending...' : 'Send Request'}
            </button>

            <p className="mt-4 flex items-center justify-center gap-1 text-[11px] text-gray-500 text-center">
              <FiShield size={12} className="shrink-0" />
              You can be connected to one partner at a time.
            </p>
          </>
        ) : (
          <>
            <h2 className="text-center text-xl font-bold text-gray-900">Request sent</h2>
            <p className="text-center text-xs text-gray-500 mt-2 px-2">
              If <span className="font-bold text-gray-800">{partner}</span> is on
              Couple Connect, they'll be notified right away. If not, we'll send
              them an invite. This request expires in 48 hours.
            </p>

            <button
              onClick={shareInvite}
              className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md"
            >
              <FiShare2 size={16} />
              {copied ? 'Invite copied!' : 'Share Invite Link'}
            </button>

            <button
              onClick={() => setShowPopup(true)}
              className="mt-3 w-full rounded-full border border-purple-300 py-3 text-sm font-medium text-purple-700"
            >
              Demo: switch to partner's phone
            </button>

            <button
              onClick={() => setStatus('input')}
              className="mt-3 w-full py-2 text-sm font-medium text-gray-500"
            >
              Cancel request
            </button>
          </>
        )}

        {/* Partner side popup */}
        {showPopup && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center p-6">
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
        )}
      </div>
    </div>
  )
}

export default Connect