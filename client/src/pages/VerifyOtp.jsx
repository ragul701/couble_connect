import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiDelete, FiSend } from 'react-icons/fi'

function VerifyOtp() {
  const navigate = useNavigate()
  const [otp, setOtp] = useState('')
  const [seconds, setSeconds] = useState(59)

  useEffect(() => {
    if (seconds === 0) return
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000)
    return () => clearTimeout(timer)
  }, [seconds])

  const pressKey = (key) => {
    if (/^[0-9]$/.test(key) && otp.length < 4) {
      setOtp(otp + key)
    }
  }

  const deleteKey = () => setOtp(otp.slice(0, -1))

  const keys = ['1', '2', '3', '-', '4', '5', '6', '*', '7', '8', '9', 'del', '@', '0', '.', 'send']

  return (
    <div className="min-h-screen flex items-center justify-center bg-purple-100 p-4">
      <div className="w-full max-w-sm bg-[#F4F0FB] rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col">

        <div className="px-6 pt-8">
          <button
            onClick={() => navigate('/verify-phone')}
            className="w-9 h-9 rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] text-white flex items-center justify-center"
          >
            <FiArrowLeft size={18} />
          </button>

          <div className="mt-4 rounded-3xl bg-[#E9E1F7] p-5 text-center">
            <h2 className="text-lg font-bold text-gray-900">Enter the code</h2>
            <p className="text-[11px] text-gray-500 mt-2">
              An 4 digit code has been sent to your number{' '}
              <span className="font-bold text-gray-800">(405) 555-0128</span>
            </p>

            <div className="flex justify-center gap-3 mt-4">
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="w-12 h-12 rounded-full bg-[#DDD2F3] flex items-center justify-center text-lg font-bold text-gray-900"
                >
                  {otp[i] || '-'}
                </div>
              ))}
            </div>

            <button className="mt-4 w-full rounded-full bg-gradient-to-r from-[#7B3FF2] to-[#A66CFF] py-3 text-white font-semibold shadow-md">
              Verify OTP
            </button>
          </div>

          <div className="text-center mt-4 mb-4 text-xs text-gray-500">
            <p>Didn't receive the code</p>
            <p className="mt-1">
              {seconds > 0 ? (
                <>Request code again 00:{String(seconds).padStart(2, '0')}s</>
              ) : (
                <button onClick={() => setSeconds(59)} className="font-bold text-purple-600">
                  Resend code
                </button>
              )}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-t-[2rem] px-6 pt-4 pb-5">
          <div className="grid grid-cols-4 gap-2">
            {keys.map((key) => {
              if (key === 'del') {
                return (
                  <button
                    key={key}
                    onClick={deleteKey}
                    className="h-11 rounded-full bg-[#F4F0FB] flex items-center justify-center text-gray-800"
                  >
                    <FiDelete size={18} />
                  </button>
                )
              }
              if (key === 'send') {
                return (
                  <button
                    key={key}
                    className="h-11 rounded-full bg-[#F4F0FB] flex items-center justify-center text-gray-800"
                  >
                    <FiSend size={18} />
                  </button>
                )
              }
              return (
                <button
                  key={key}
                  onClick={() => pressKey(key)}
                  className="h-11 rounded-full bg-[#F4F0FB] text-lg font-medium text-gray-900 active:bg-[#7B3FF2] active:text-white"
                >
                  {key}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default VerifyOtp