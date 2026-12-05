import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'
import { api } from '../services/api'
import AuthLayout from '../components/AuthLayout'

function Login() {
  const navigate = useNavigate()
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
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
    <AuthLayout title="Welcome back" subtitle="Sign in to continue your private chat.">
      <label className="text-sm font-semibold text-gray-800">Email or Phone Number</label>
      <div className="relative mt-2 mb-4">
        <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" size={18} />
        <input
          type="text"
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          placeholder="Your email or phone number"
          className="w-full rounded-full border border-gray-200 pl-11 pr-5 py-3 text-sm outline-none focus:border-purple-500"
        />
      </div>

      <label className="text-sm font-semibold text-gray-800">Password</label>
      <div className="relative mt-2">
        <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400" size={18} />
        <input
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          placeholder="Your password"
          className="w-full rounded-full border border-gray-200 pl-11 pr-12 py-3 text-sm outline-none focus:border-purple-500"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
        >
          {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </button>
      </div>

      {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

      <button
        onClick={handleLogin}
        disabled={loading}
        className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition disabled:opacity-60"
      >
        {loading ? 'Signing in...' : 'Sign In'}
      </button>

      <p className="mt-auto pt-6 text-center text-xs text-gray-600">
        New here?{' '}
        <button type="button" onClick={() => navigate('/')} className="font-bold text-black">
          Create account
        </button>
      </p>
    </AuthLayout>
  )
}

export default Login