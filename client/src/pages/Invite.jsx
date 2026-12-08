import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { FiCheckCircle, FiMessageCircle, FiDownload } from 'react-icons/fi'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

export default function Invite() {
  const { token } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const [invite, setInvite] = useState(null)
  const [error, setError] = useState('')
  const [accepted, setAccepted] = useState(null) // accept pannina apram partner peyar
  const [installEvent, setInstallEvent] = useState(null)
  const [showHint, setShowHint] = useState(false)
  const autoRan = useRef(false)

  useEffect(() => {
    api(`/connect/invite/${token}`)
      .then(setInvite)
      .catch((err) => setError(err.message))
  }, [token])

  // Browser "install app" kudutha adhai pidichukkum
  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallEvent(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const installApp = async () => {
    if (installEvent) {
      installEvent.prompt()
      await installEvent.userChoice
      setInstallEvent(null)
    } else {
      setShowHint(true)
    }
  }

  const respond = async (action) => {
    if (!localStorage.getItem('cc_token')) {
      localStorage.setItem('pendingInvite', token)
      toast('Please create account / login first')
      return navigate('/login')
    }

    try {
      const data = await api(`/connect/invite/${token}/${action}`, { method: 'POST' })
      if (action === 'accept') {
        setAccepted(data.partner || invite?.fromName || 'Partner')
      } else {
        toast('Declined')
        navigate('/')
      }
    } catch (err) {
      toast.error(err.message)
    }
  }

  // Popup la irundhu Accept / Decline thattina (?a=accept)
  useEffect(() => {
    const action = params.get('a')
    if (!invite || autoRan.current || invite.status !== 'pending') return
    if (action !== 'accept' && action !== 'decline') return
    autoRan.current = true
    respond(action)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invite])

  // Accept pannina apram
  if (accepted) {
    return (
      <AuthLayout title="You're connected!" subtitle={`You and ${accepted} are now connected.`}>
        <div className="mx-auto mt-2 w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
          <FiCheckCircle size={34} />
        </div>
        <p className="mt-4 text-center text-sm text-gray-600">
          Your private chat for two is ready.
        </p>

        <button
          onClick={() => navigate('/chat')}
          className="mt-6 w-full flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
        >
          <FiMessageCircle size={18} />
          Continue chat
        </button>

        <button
          onClick={installApp}
          className="mt-3 w-full flex items-center justify-center gap-2 rounded-full border border-purple-200 bg-purple-50 py-3 text-sm font-semibold text-purple-700 active:scale-[0.98] transition"
        >
          <FiDownload size={17} />
          Download app
        </button>

        {showHint && (
          <p className="mt-3 rounded-xl bg-purple-50 px-3 py-2 text-center text-xs text-purple-700">
            Browser menu (⋮) la <b>Add to Home screen</b> / <b>Install app</b> nokkunga.
          </p>
        )}
      </AuthLayout>
    )
  }

  const title = invite
    ? `${invite.fromName} invited you`
    : error
    ? 'Invite problem'
    : 'Loading invite'

  return (
    <AuthLayout title={title} subtitle="to Couple Connect, a private space just for two.">
      {error ? (
        <p className="text-center text-sm text-red-500">{error}</p>
      ) : !invite ? (
        <p className="text-center text-sm text-gray-500">Loading...</p>
      ) : (
        <>
          <p className="text-center text-sm text-gray-600">
            Accepting starts a private chat between just the two of you.
          </p>

          <button
            onClick={() => respond('accept')}
            className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
          >
            Accept
          </button>
          <button
            onClick={() => respond('decline')}
            className="mt-3 w-full rounded-full border border-gray-200 py-3 text-sm font-medium text-gray-700"
          >
            Decline
          </button>
        </>
      )}
    </AuthLayout>
  )
}