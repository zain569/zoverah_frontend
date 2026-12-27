import { useEffect, useRef, useState } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router-dom'
import {
  AuthButton,
  AuthCard,
  AuthInput,
  AuthNotice,
  AuthPageLink,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/VerifyEmailPage.css'

function VerifyEmailPage() {
  const location = useLocation()
  const { token: routeToken } = useParams()
  const [searchParams] = useSearchParams()
  const hashValue = location.hash.replace(/^#/, '')
  const hashParams = new URLSearchParams(hashValue)
  const hashToken =
    hashParams.get('token') ||
    hashParams.get('verificationToken') ||
    (/^[A-Za-z0-9_-]{43}$/.test(hashValue) ? hashValue : '')
  const token =
    routeToken ||
    searchParams.get('token') ||
    searchParams.get('verificationToken') ||
    searchParams.get('verification_token') ||
    hashToken ||
    ''
  const request = useRef(null)
  const [result, setResult] = useState(() => token
    ? null
    : { tone: 'error', message: 'This verification link has no token. Request a fresh link below.' })
  const [email, setEmail] = useState('')
  const [resendMessage, setResendMessage] = useState('')
  const [resendError, setResendError] = useState('')
  const [resending, setResending] = useState(false)

  useEffect(() => {
    if (!token) return
    let active = true
    if (request.current?.token !== token) {
      request.current = { token, promise: authApi.verifyEmail({ token }) }
    }
    request.current.promise
      .then(() => {
        if (active) {
          setResult({
            tone: 'success',
            message: 'Your email is verified. You can now sign in to your ZEVORAH account.',
          })
        }
      })
      .catch((error) => {
        if (active) setResult({ tone: 'error', message: getErrorMessage(error) })
      })
      .finally(() => {
        window.history.replaceState(window.history.state, '', '/verify-email')
      })
    return () => {
      active = false
    }
  }, [token])

  async function resendVerification(event) {
    event.preventDefault()
    setResendMessage('')
    setResendError('')
    setResending(true)
    try {
      const { data } = await authApi.resendVerification({ email })
      setResendMessage(data.message || 'If your account needs verification, a new link has been sent.')
    } catch (error) {
      setResendError(getErrorMessage(error))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthCard
      className="verify-email-page"
      eyebrow="A personal welcome"
      title="Verify Your Email"
      description="We’re confirming your email address so you can enjoy the complete ZEVORAH experience."
    >
      {result
        ? <AuthNotice tone={result.tone}>{result.message}</AuthNotice>
        : <div className="verification-pending" role="status">Securing your account…</div>}
      {result?.tone === 'error' && (
        <form className="auth-form verification-resend-form" onSubmit={resendVerification}>
          <AuthInput
            label="Account email address"
            type="email"
            name="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          {resendMessage && <AuthNotice tone="success">{resendMessage}</AuthNotice>}
          {resendError && <AuthNotice tone="error">{resendError}</AuthNotice>}
          <AuthButton type="submit" loading={resending}>
            Resend verification link
          </AuthButton>
        </form>
      )}
      <p className="auth-switch">
        <AuthPageLink to="/login" leading>Back to sign in</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default VerifyEmailPage
