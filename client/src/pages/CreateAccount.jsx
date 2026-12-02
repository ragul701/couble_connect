import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FcGoogle } from 'react-icons/fc'
import { FiEye, FiEyeOff } from 'react-icons/fi'
import { api } from '../services/api'

function CreateAccount() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [contact, setContact] = useState('')
  const [password, setPassword] = useState('')
  const [gender, setGender] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleContinue = async () => {
    if (!username || !contact || !password || !gender) {
      setError('Please fill in all fields')
      return
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters')
      return
    }

    setError('')
    setLoading(true)
    try {
      const data = await api('/auth/signup', {
        method: 'POST',
        body: { username, contact, password, gender },
      })

      localStorage.setItem('cc_token', data.token)
      localStorage.setItem('cc_user', JSON.stringify(data.user))

      const invite = localStorage.getItem('cc_invite')
      if (invite) {
        localStorage.removeItem('cc_invite')
        navigate('/chat', { state: { partner: invite } })
      } else {
        navigate('/connect')
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'mt-2 mb-4 w-full rounded-full border border-gray-200 px-5 py-3 text-sm outline-none focus:border-purple-500'

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="w-full max-w-sm bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col">

        {/* Purple header */}
        <div className="bg-gradient-to-b from-[#7B3FF2] to-[#A66CFF] px-6 pt-10 pb-10 text-center">
          <h1 className="text-white text-2xl font-bold">Create Account</h1>
          <p className="text-purple-100 text-xs mt-2 px-4">
            Set up your profile and connect with your partner privately and safely.
          </p>
        </div>

        {/* Form */}
        <div className="bg-white -mt-5 rounded-t-[2rem] px-6 pt-6 pb-6 flex flex-col">

          <label className="text-sm font-semibold text-gray-800">Username</label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Your username"
            className={inputClass}
          />

          <label className="text-sm font-semibold text-gray-800">Email or Phone Number</label>
          <input
            type="text"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="Your email or phone number"
            className={inputClass}
          />

          <label className="text-sm font-semibold text-gray-800">Password</label>
          <div className="relative mt-2 mb-4">
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-full border border-gray-200 px-5 py-3 pr-12 text-sm outline-none focus:border-purple-500"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>

          {/* Gender */}
          <label className="text-sm font-semibold text-gray-800">Gender</label>
          <div className="mt-2 flex gap-3">
            {['Male', 'Female'].map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGender(g)}
                className={`flex-1 rounded-full py-3 text-sm font-medium border transition ${
                  gender === g
                    ? 'bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white border-transparent shadow-md'
                    : 'bg-white text-gray-700 border-gray-200'
                }`}
              >
                {g}
              </button>
            ))}
          </div>

          {error && <p className="mt-3 text-xs text-red-500 text-center">{error}</p>}

          <button
            onClick={handleContinue}
            disabled={loading}
            className="mt-5 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md disabled:opacity-60"
          >
            {loading ? 'Creating account...' : 'Continue Now'}
          </button>

          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-gray-200"></div>
            <span className="text-xs text-gray-400">or</span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <button className="w-full flex items-center justify-center gap-2 rounded-full border border-gray-200 py-3 text-sm font-medium text-gray-800">
            <FcGoogle size={20} /> Sign up with Google
          </button>

          <p className="pt-5 text-center text-xs text-gray-600">
            Already have an account?{' '}
            <span className="font-bold text-black cursor-pointer">Sign In</span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default CreateAccount