import { FiHeart } from 'react-icons/fi'

export default function TabHeader({ title, subtitle, children, left, right }) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-[#241257] via-[#4521A8] to-[#7B3FF2] px-6 pt-10 pb-12 text-center">
      <style>{`
        @keyframes ccFloat {
          0%, 100% { transform: translateY(0) scale(1); opacity: .35; }
          50% { transform: translateY(-14px) scale(1.15); opacity: .9; }
        }
      `}</style>

      <div className="pointer-events-none absolute -top-12 -left-12 w-44 h-44 rounded-full bg-[#A66CFF]/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -right-10 w-44 h-44 rounded-full bg-[#F06BA8]/30 blur-2xl" />

      <FiHeart className="pointer-events-none absolute top-8 left-8 text-pink-300" size={14}
        style={{ animation: 'ccFloat 4s ease-in-out infinite' }} />
      <FiHeart className="pointer-events-none absolute top-14 right-10 text-purple-200" size={10}
        style={{ animation: 'ccFloat 5s ease-in-out infinite .8s' }} />
      <FiHeart className="pointer-events-none absolute bottom-10 left-12 text-purple-200" size={10}
        style={{ animation: 'ccFloat 4.5s ease-in-out infinite 1.4s' }} />

      {left && <div className="absolute top-4 left-4 z-10">{left}</div>}
      {right && <div className="absolute top-4 right-4 z-10">{right}</div>}

      <div className="relative">{children}</div>

      <h1 className="relative mt-4 text-white text-2xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="relative text-purple-100 text-sm mt-1.5 px-2">{subtitle}</p>}
    </div>
  )
}