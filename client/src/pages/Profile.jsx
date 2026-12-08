import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiUser,
  FiCalendar,
  FiCamera,
  FiEdit2,
  FiLogOut,
} from 'react-icons/fi'
import { api } from '../services/api'

function Profile() {
  const navigate = useNavigate()

  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await api('/profile')
        setUser(data.user)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    loadProfile()
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('cc_token')
    localStorage.removeItem('cc_user')
    navigate('/login')
  }

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading profile...</div>
  }

  if (error) {
    return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>
  }

  return (
    <div className="min-h-screen bg-purple-50 px-4 py-8">
      <div className="max-w-md mx-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex flex-col items-center">
            <div className="relative w-28 h-28 rounded-full bg-purple-100 flex items-center justify-center">
              <FiUser size={48} className="text-purple-500" />
              <button type="button" disabled className="absolute bottom-0 right-0 rounded-full bg-purple-600 p-2 text-white">
                <FiCamera size={17} />
              </button>
            </div>

            <h2 className="mt-4 text-xl font-bold text-gray-900">
              {user?.username}
            </h2>
            <p className="text-sm text-gray-500">Couple Connect member</p>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-4">
              <FiUser className="text-purple-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">Username</p>
                <p className="font-semibold text-gray-800">{user?.username}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-4">
              <FiUser className="text-purple-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">Gender</p>
                <p className="font-semibold text-gray-800">{user?.gender}</p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-4">
              <FiCalendar className="text-purple-600" size={20} />
              <div>
                <p className="text-xs text-gray-500">Joined</p>
                <p className="font-semibold text-gray-800">
                  {user?.createdAt
                    ? new Date(user.createdAt).toLocaleDateString()
                    : 'Not available'}
                </p>
              </div>
            </div>
          </div>

          <button type="button" disabled className="mt-6 w-full flex items-center justify-center gap-2 rounded-full border border-purple-200 py-3 font-semibold text-purple-600">
            <FiEdit2 size={17} />
            Edit Profile
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-3 w-full flex items-center justify-center gap-2 rounded-full bg-red-50 py-3 font-semibold text-red-600"
          >
            <FiLogOut size={17} />
            Logout
          </button>
        </div>
      </div>
    </div>
  )
}

export default Profile