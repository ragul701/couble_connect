import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { api } from '../services/api'

function Login() {
  const navigate = useNavigate()
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (!contact.trim() || !password) {
      setError('Please enter your email or phone and password')
      return
    }
    setError('')
    setLoading(true)

    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: { contact: contact.trim(), password },
      })

      localStorage.setItem('cc_token', data.token)
      localStorage.setItem('cc_user', JSON.stringify(data.user))
      toast.success('Welcome back!')

      // invite link la vandhu login pannina, thirumba invite page ku anuppu
      const pending = localStorage.getItem('pendingInvite')
      if (pending) {
        localStorage.removeItem('pendingInvite')
        navigate(`/invite/${pending}`)
      } else {
        navigate('/connect')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="w-full max-w-sm min-h-[640px] bg-[#F4F0FB] rounded-[2.5rem] shadow-2xl flex flex-col justify-center px-6 py-10">
        <h1 className="text-center text-2xl font-bold text-gray-900">Welcome back</h1>
        <p className="text-center text-xs text-gray-500 mt-2">
          Sign in to your Couple Connect account
        </p>

        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Email or phone number"
          className="mt-8 w-full rounded-full bg-[#E9E1F7] px-5 py-3 text-sm outline-none"
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          placeholder="Password"
          className="mt-4 w-full rounded-full bg-[#E9E1F7] px-5 py-3 text-sm outline-none"
        />

        {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md disabled:opacity-60"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="mt-5 text-center text-xs text-gray-500">
          New here?{' '}
          <button onClick={() => navigate('/')} className="font-semibold text-purple-700">
            Create account
          </button>
        </p>
      </div>
    </div>
  )
}

export default Login