import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, KeyRound, ArrowLeft, Loader2 } from 'lucide-react'
import { authApi } from '../api/auth'
import { useAuthStore } from '../store/authStore'
import { getPath } from '../App'
import BrainLogo from '../components/shared/BrainLogo'

type Step = 'phone' | 'otp'

export default function Login() {
  const navigate = useNavigate()
  const { setAuth, isAuthenticated } = useAuthStore()

  const [step, setStep] = useState<Step>('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [countdown, setCountdown] = useState(0)

  // Redirect if already authenticated
  if (isAuthenticated) {
    navigate(getPath('/chat'))
    return null
  }

  const formatPhone = (value: string) => {
    // Remove non-digits
    const digits = value.replace(/\D/g, '')
    // Limit to 10 digits
    return digits.slice(0, 10)
  }

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (phone.length !== 10) {
      setError('Please enter a valid 10-digit phone number')
      return
    }

    setLoading(true)
    try {
      const response = await authApi.sendOTP(`+91${phone}`)
      if (response.success) {
        setStep('otp')
        // Start countdown
        setCountdown(response.expires_in || 300)
        const timer = setInterval(() => {
          setCountdown((prev) => {
            if (prev <= 1) {
              clearInterval(timer)
              return 0
            }
            return prev - 1
          })
        }, 1000)
      } else {
        setError(response.message)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (otp.length !== 6) {
      setError('Please enter a valid 6-digit OTP')
      return
    }

    setLoading(true)
    try {
      const response = await authApi.verifyOTP(`+91${phone}`, otp)
      if (response.success && response.user && response.token) {
        setAuth(response.user, response.token)
        navigate(getPath('/chat'))
      } else {
        setError(response.message)
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid OTP')
    } finally {
      setLoading(false)
    }
  }

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-sage-50 to-white flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="mx-auto mb-4">
            <BrainLogo size={64} variant="red" className="mx-auto" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome to Sage AI</h1>
          <p className="text-gray-500 mt-2">Ask your data anything</p>
        </div>

        {/* Form Card */}
        <div className="card p-8">
          {step === 'phone' ? (
            <form onSubmit={handleSendOTP}>
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-4 bg-gray-100 border border-r-0 border-gray-300 rounded-l-lg text-gray-600">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    placeholder="Enter your phone number"
                    className="input rounded-l-none"
                    autoFocus
                  />
                </div>
              </div>

              {error && (
                <p className="text-red-500 text-sm mb-4">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || phone.length !== 10}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Phone className="w-5 h-5" />
                    Send OTP
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <button
                type="button"
                onClick={() => {
                  setStep('phone')
                  setOtp('')
                  setError('')
                }}
                className="flex items-center gap-1 text-sage-600 hover:text-sage-700 mb-6"
              >
                <ArrowLeft className="w-4 h-4" />
                Change number
              </button>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter OTP sent to +91 {phone}
                </label>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className="input text-center text-2xl tracking-widest"
                  autoFocus
                />
                {countdown > 0 && (
                  <p className="text-sm text-gray-500 mt-2">
                    OTP expires in {formatCountdown(countdown)}
                  </p>
                )}
              </div>

              {error && (
                <p className="text-red-500 text-sm mb-4">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading || otp.length !== 6}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-5 h-5" />
                    Verify OTP
                  </>
                )}
              </button>

              {countdown === 0 && (
                <button
                  type="button"
                  onClick={handleSendOTP}
                  disabled={loading}
                  className="w-full mt-4 text-sage-600 hover:text-sage-700"
                >
                  Resend OTP
                </button>
              )}
            </form>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          OTP will be sent to your WhatsApp
        </p>
      </div>
    </div>
  )
}
