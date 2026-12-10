import { Navigate, useNavigate, useOutletContext } from 'react-router-dom'
import { FiLock } from 'react-icons/fi'
import TabHeader from './TabHeader'

// connected-ah irundha page-ah kaattum (illa redirectTo-ku anuppum), illana "Locked" screen
export default function Gate({ name, Icon, redirectTo, children }) {
  const navigate = useNavigate()
  const { connected } = useOutletContext()

  if (connected === undefined) {
    return <div className="p-10 text-center text-sm text-gray-400">Loading...</div>
  }

  if (connected) {
    return redirectTo ? <Navigate to={redirectTo} replace /> : children
  }

  return (
    <>
      <TabHeader title={name} subtitle="Locked until you connect">
        <div className="relative mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-white/15 border border-white/20 text-white shadow-xl backdrop-blur-sm">
          <Icon size={32} />
          <span className="absolute -bottom-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#F06BA8] ring-2 ring-white">
            <FiLock size={15} />
          </span>
        </div>
      </TabHeader>

      <div className="-mt-6 relative rounded-t-[2rem] bg-white px-6 pt-8 pb-8 text-center">
        <p className="text-sm text-gray-600">
          Connect with your partner to unlock <span className="font-bold text-gray-900">{name}</span>.
        </p>
        <button
          onClick={() => navigate('/app/connect')}
          className="mt-6 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-lg shadow-purple-300/50 active:scale-[0.98] transition"
        >
          Connect now
        </button>
      </div>
    </>
  )
}