import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiLock, FiX, FiChevronDown } from 'react-icons/fi'

function VerifyPhone() {
  const navigate = useNavigate()
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('+91')

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="w-full max-w-sm min-h-[640px] bg-[#F4F0FB] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col px-6 pt-10 pb-8">

        <button
          onClick={() => navigate('/')}
          className="w-9 h-9 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center"
        >
          <FiArrowLeft size={18} />
        </button>

        <div className="flex-1 flex items-center justify-center py-6">
          <div className="w-36 h-36 rounded-3xl bg-gradient-to-br from-[#7B3FF2] via-[#A66CFF] to-[#5ec8f2] flex items-center justify-center shadow-xl rotate-6">
            <FiLock size={64} className="text-white" />
          </div>
        </div>

        <h2 className="text-center text-xl font-bold text-gray-900">
          Verify Phone Number
        </h2>
        <p className="text-center text-xs text-gray-500 mt-2 px-4">
          Allow a call and call log access to automatically verify your phone number easily.
        </p>

        <div className="mt-6 flex items-center gap-2">
          <div className="relative">
            <select
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="appearance-none rounded-full bg-[#E9E1F7] pl-4 pr-8 py-3 text-sm outline-none"
            >
              <option value="+91">+91</option>
              <option value="+1">+1</option>
              <option value="+44">+44</option>
              <option value="+971">+971</option>
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
          </div>

          <div className="relative flex-1">
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Phone number"
              className="w-full rounded-full bg-[#E9E1F7] px-5 py-3 pr-10 text-sm outline-none"
            />
            {phone && (
              <button
                onClick={() => setPhone('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-gray-400 text-white flex items-center justify-center"
              >
                <FiX size={12} />
              </button>
            )}
          </div>
        </div>

        <button
          onClick={() => navigate('/verify-otp')}
          className="mt-5 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md"
        >
          Keep Going
        </button>
      </div>
    </div>
  )
}

export default VerifyPhone