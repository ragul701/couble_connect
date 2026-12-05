import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

export default function Invite() {
  const { token } = useParams()
  const navigate = useNavigate()
  const [invite, setInvite] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api(`/connect/invite/${token}`)
      .then(setInvite)
      .catch((err) => setError(err.message))
  }, [token])

  const respond = async (action) => {
    if (!localStorage.getItem('cc_token')) {
      localStorage.setItem('pendingInvite', token)
      toast('Please create account / login first')
      return navigate('/login')
    }

    try {
      await api(`/connect/invite/${token}/${action}`, { method: 'POST' })
      if (action === 'accept') {
        navigate('/chat')
      } else {
        toast('Declined')
        navigate('/')
      }
    } catch (err) {
      toast.error(err.message)
    }
  }

  const title = invite
    ? `${invite.fromName} invited you`
    : error
    ? 'Invite problem'
    : 'Loading invite'

  return (
    <AuthLayout
      title={title}
      subtitle="to Couple Connect, a private space just for two."
    >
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