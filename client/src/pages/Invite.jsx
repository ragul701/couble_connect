import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../services/api'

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-purple-600 to-purple-900">
      <div className="bg-white rounded-2xl p-8 w-80 text-center">
        {error ? (
          <p className="text-red-500">{error}</p>
        ) : !invite ? (
          <p className="text-gray-500">Loading...</p>
        ) : (
          <>
            <h2 className="text-xl font-semibold">{invite.fromName} invited you</h2>
            <p className="text-gray-500 mt-2">
              to Couple Connect, a private space just for two.
            </p>
            <button
              onClick={() => respond('accept')}
              className="w-full mt-6 py-3 rounded-full bg-purple-600 text-white"
            >
              Accept
            </button>
            <button
              onClick={() => respond('decline')}
              className="w-full mt-3 py-3 rounded-full border"
            >
              Decline
            </button>
          </>
        )}
      </div>
    </div>
  )
}