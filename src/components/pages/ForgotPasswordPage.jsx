import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  AuthButton,
  AuthCard,
  AuthInput,
  AuthNotice,
  AuthPageLink,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/ForgotPasswordPage.css'

function ForgotPasswordPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState(location.state?.email || '')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authApi.forgotPassword({ email })
      navigate('/verify-otp', { state: { email: email.trim() } })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      className="forgot-password-page"
      eyebrow="A little help"
      title="Forgot Password?"
      description="Enter the email address linked to your account. We’ll send you a six-digit reset code."
    >
      {error && <AuthNotice tone="error">{error}</AuthNotice>}
      <form className="auth-form" onSubmit={submit}>
        <AuthInput
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <AuthButton type="submit" loading={loading}>
          Send reset code
        </AuthButton>
      </form>
      <p className="auth-switch">
        <AuthPageLink to="/login" leading>Back to sign in</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default ForgotPasswordPage
