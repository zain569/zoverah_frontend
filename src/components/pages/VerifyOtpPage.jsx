import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AuthButton,
  AuthCard,
  AuthNotice,
  AuthPageLink,
  OTPInput,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/VerifyOtpPage.css'

function VerifyOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const email = location.state?.email || ''
  const [code, setCode] = useState(() => Array(6).fill(''))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(300)
  const [resendWait, setResendWait] = useState(60)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((seconds) => Math.max(0, seconds - 1))
      setResendWait((seconds) => Math.max(0, seconds - 1))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [])

  async function submit(event) {
    event.preventDefault()
    setError('')
    const otp = code.join('')
    if (otp.length !== 6) {
      setError('Enter all six digits from your email.')
      return
    }
    setLoading(true)
    try {
      const { data } = await authApi.verifyResetOtp({ email, otp })
      navigate('/reset-password', { state: { email, resetToken: data.resetToken } })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  async function resend() {
    setError('')
    setResending(true)
    try {
      await authApi.forgotPassword({ email })
      setCode(Array(6).fill(''))
      setSecondsLeft(300)
      setResendWait(60)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setResending(false)
    }
  }

  const formattedTime = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`

  return (
    <AuthCard
      className="verify-otp-page"
      eyebrow="One final detail"
      title="Verify Your Email"
      description={
        email
          ? <>Enter the six-digit code sent to <strong className="email-emphasis">{email}</strong>.</>
          : 'Enter the six-digit code sent to your email address.'
      }
    >
      {error && <AuthNotice tone="error">{error}</AuthNotice>}
      {!email && (
        <AuthNotice tone="error">
          This verification session has expired. Request a fresh reset code to continue.
        </AuthNotice>
      )}
      <form className="auth-form" onSubmit={submit}>
        <OTPInput value={code} onChange={setCode} disabled={!email || loading} />
        <div className="otp-meta">
          <span>Code expires in <strong>{formattedTime}</strong></span>
          <button
            className="text-button"
            type="button"
            onClick={resend}
            disabled={!email || resendWait > 0 || resending}
          >
            {resending ? 'Sending…' : resendWait > 0 ? `Resend in ${resendWait}s` : 'Resend code'}
          </button>
        </div>
        <AuthButton type="submit" loading={loading} disabled={!email}>
          Verify code
        </AuthButton>
      </form>
      <p className="auth-switch">
        <AuthPageLink to="/forgot-password" leading>Change email address</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default VerifyOtpPage
