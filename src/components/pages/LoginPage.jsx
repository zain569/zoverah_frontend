import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AuthButton,
  AuthCard,
  AuthInput,
  AuthNotice,
  AuthPageLink,
  PasswordInput,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/LoginPage.css'

function LoginPage({ onLogin, sessionError }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState(() => localStorage.getItem('zevorah-remembered-email') || '')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await authApi.login({ email, password })
      if (remember) localStorage.setItem('zevorah-remembered-email', email.trim())
      else localStorage.removeItem('zevorah-remembered-email')
      onLogin(data.user)
      navigate('/account', { replace: true })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      className="login-page"
      eyebrow="The ZEVORAH experience"
      title="Welcome Back!"
      description="Sign in to continue your journey into the art of fine fragrance."
    >
      {(error || sessionError) && (
        <AuthNotice tone="error">{error || sessionError}</AuthNotice>
      )}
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
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <div className="form-options">
          <label className="check-label">
            <input
              type="checkbox"
              checked={remember}
              onChange={(event) => setRemember(event.target.checked)}
            />
            <span className="custom-check" aria-hidden="true" />
            <span>Remember me</span>
          </label>
          <AuthPageLink to="/forgot-password">Forgot password?</AuthPageLink>
        </div>
        <AuthButton type="submit" loading={loading}>
          Sign in
        </AuthButton>
      </form>
      <p className="auth-switch">
        New to ZEVORAH?{' '}
        <AuthPageLink to="/register">Create an account</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default LoginPage
