import { FiHeart, FiLock, FiClock, FiArrowLeft } from 'react-icons/fi'

function MaleAvatar() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <path d="M10 64c0-12 9-19 22-19s22 7 22 19z" fill="#5B8DEF" />
      <rect x="28" y="36" width="8" height="10" rx="3" fill="#F2BE98" />
      <circle cx="32" cy="27" r="11" fill="#F5C9A6" />
      <path d="M20.5 26c-1-9 5-15 11.5-15s12.5 6 11.5 15c-2.5-4.5-6.5-6.5-11.5-6.5S23 21.5 20.5 26z" fill="#2B2340" />
      <circle cx="28" cy="28" r="1.2" fill="#2B2340" />
      <circle cx="36" cy="28" r="1.2" fill="#2B2340" />
      <path d="M29 32.5c1.8 1.5 4.2 1.5 6 0" stroke="#C9825B" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

function FemaleAvatar() {
  return (
    <svg viewBox="0 0 64 64" className="w-full h-full">
      <path d="M17 30c0-11 6-19 15-19s15 8 15 19v17c0 3-3 5-6 5H23c-3 0-6-2-6-5z" fill="#4A2A5E" />
      <path d="M10 64c0-12 9-19 22-19s22 7 22 19z" fill="#F06BA8" />
      <rect x="28" y="36" width="8" height="10" rx="3" fill="#F2BE98" />
      <circle cx="32" cy="27" r="11" fill="#F5C9A6" />
      <path d="M20.5 27c.5-9 5.5-14 11.5-14s11 5 11.5 14c-4-2-8-6-11.5-7.5C28.5 21 24.5 25 20.5 27z" fill="#4A2A5E" />
      <circle cx="28" cy="29" r="1.2" fill="#2B2340" />
      <circle cx="36" cy="29" r="1.2" fill="#2B2340" />
      <path d="M29 33c1.8 1.5 4.2 1.5 6 0" stroke="#C9825B" strokeWidth="1.3" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export default function AuthLayout({
  title,
  subtitle,
  badge = 'Private and secure',
  waiting = false,
  onBack,
  overlay,
  children,
}) {
  return (
    <div className="min-h-[100dvh] sm:flex sm:items-center sm:justify-center sm:bg-purple-100 sm:p-4">
      <style>{`
        @keyframes ccFloat {
          0%, 100% { transform: translateY(0) scale(1); opacity: .35; }
          50% { transform: translateY(-14px) scale(1.15); opacity: .9; }
        }
        @keyframes ccBeat {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.18); }
        }
      `}</style>

      <div className="relative w-full min-h-[100dvh] sm:min-h-0 sm:max-w-sm bg-white sm:rounded-[2.5rem] overflow-hidden sm:shadow-2xl flex flex-col">

        {/* Header */}
        <div className="relative overflow-hidden bg-gradient-to-b from-[#241257] via-[#4521A8] to-[#7B3FF2] px-6 pt-12 pb-14 text-center">
          <div className="pointer-events-none absolute -top-12 -left-12 w-44 h-44 rounded-full bg-[#A66CFF]/40 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-[#F06BA8]/30 blur-2xl" />

          <FiHeart className="pointer-events-none absolute top-8 left-8 text-pink-300" size={14}
            style={{ animation: 'ccFloat 4s ease-in-out infinite' }} />
          <FiHeart className="pointer-events-none absolute top-16 right-10 text-purple-200" size={10}
            style={{ animation: 'ccFloat 5s ease-in-out infinite .8s' }} />
          <FiHeart className="pointer-events-none absolute bottom-12 left-12 text-purple-200" size={10}
            style={{ animation: 'ccFloat 4.5s ease-in-out infinite 1.4s' }} />
          <FiHeart className="pointer-events-none absolute bottom-16 right-8 text-pink-300" size={14}
            style={{ animation: 'ccFloat 5.5s ease-in-out infinite .3s' }} />

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="absolute top-5 left-5 z-20 w-9 h-9 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center backdrop-blur-sm"
            >
              <FiArrowLeft size={18} />
            </button>
          )}

          <div className="relative flex items-center justify-center">
            <div className="w-16 h-16 rounded-full bg-[#E6DBFF] ring-4 ring-white/90 shadow-xl overflow-hidden">
              <MaleAvatar />
            </div>
            <div
              className="relative z-10 -mx-3 w-8 h-8 rounded-full bg-gradient-to-br from-[#F06BA8] to-[#FF8FC0] ring-2 ring-white flex items-center justify-center shadow-lg"
              style={{ animation: 'ccBeat 1.6s ease-in-out infinite' }}
            >
              {waiting ? <FiClock size={14} className="text-white" /> : <FiHeart size={14} className="text-white" />}
            </div>
            <div className="w-16 h-16 rounded-full bg-[#FBD9E8] ring-4 ring-white/90 shadow-xl overflow-hidden">
              <FemaleAvatar />
            </div>
          </div>

          <h1 className="relative mt-5 text-white text-2xl font-extrabold tracking-tight">{title}</h1>
          {subtitle && <p className="relative text-purple-100 text-sm mt-1.5 px-4">{subtitle}</p>}

          {badge && (
            <span className="relative mt-4 inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/20 px-3 py-1 text-[11px] font-medium text-purple-50 backdrop-blur-sm">
              <FiLock size={11} /> {badge}
            </span>
          )}
        </div>

        {/* Page content goes here */}
        <div className="flex-1 bg-white -mt-6 rounded-t-[2rem] px-6 pt-7 pb-8 flex flex-col relative">
          {children}
        </div>

        {overlay}
      </div>
    </div>
  )
}