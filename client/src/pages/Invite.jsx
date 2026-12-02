import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FiHeart, FiGlobe, FiCheckCircle, FiSmartphone } from 'react-icons/fi'

function Invite() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const from = params.get('from') || 'Your partner'
  const [view, setView] = useState('invite') // invite | install | declined

  const accept = () => {
    localStorage.setItem('cc_invite', from)
    setView('install')
  }

  const continueOnWeb = () => {
    localStorage.setItem('cc_invite', from)
    navigate('/')
  }

  const decline = () => {
    localStorage.removeItem('cc_invite')
    setView('declined')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="w-full max-w-sm min-h-[640px] bg-[#F4F0FB] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col px-6 pt-14 pb-8">

        <div className="flex-1 flex items-center justify-center py-6">
          <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-[#7B3FF2] via-[#A66CFF] to-[#5ec8f2] flex items-center justify-center shadow-xl rotate-6">
            {view === 'declined' ? (
              <FiCheckCircle size={64} className="text-white" />
            ) : view === 'install' ? (
              <FiSmartphone size={64} className="text-white" />
            ) : (
              <FiHeart size={64} className="text-white" />
            )}
          </div>
        </div>

        {view === 'invite' && (
          <>
            <h2 className="text-center text-xl font-bold text-gray-900">
              {from} invited you to Couple Connect
            </h2>
            <p className="text-center text-xs text-gray-500 mt-2 px-2">
              Couple Connect is a private space for just two people. Accepting starts a private chat between you and {from}.
            </p>

            <button
              onClick={accept}
              className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md"
            >
              Accept
            </button>

            <button
              onClick={continueOnWeb}
              className="mt-3 w-full flex items-center justify-center gap-2 rounded-full border border-purple-300 py-3 text-sm font-medium text-purple-700"
            >
              <FiGlobe size={16} /> Continue on web
            </button>

            <button
              onClick={decline}
              className="mt-3 w-full py-2 text-sm font-medium text-gray-500"
            >
              Decline
            </button>
          </>
        )}

        {view === 'install' && (
          <>
            <h2 className="text-center text-xl font-bold text-gray-900">Get the app</h2>
            <p className="text-center text-xs text-gray-500 mt-2 px-2">
              Install Couple Connect and sign up. After you verify your phone or email, your chat with {from} opens automatically.
            </p>

            <button className="mt-6 w-full rounded-full bg-gray-900 py-3 text-white text-sm font-semibold">
              Get it on Google Play
            </button>
            <button className="mt-3 w-full rounded-full bg-gray-900 py-3 text-white text-sm font-semibold">
              Download on the App Store
            </button>

            <button
              onClick={continueOnWeb}
              className="mt-3 w-full flex items-center justify-center gap-2 rounded-full border border-purple-300 py-3 text-sm font-medium text-purple-700"
            >
              <FiGlobe size={16} /> Continue on web instead
            </button>
          </>
        )}

        {view === 'declined' && (
          <>
            <h2 className="text-center text-xl font-bold text-gray-900">Request declined</h2>
            <p className="text-center text-xs text-gray-500 mt-2 px-2">
              You declined the invite. {from} will only be told that the request wasn't accepted. You can close this page.
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default Invite