import { useState } from 'react'
import {
  AuthButton,
  AuthCard,
  AuthInput,
  AuthNotice,
  AuthPageLink,
  PasswordInput,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/RegisterPage.css'

function RegisterPage() {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [resendMessage, setResendMessage] = useState('')
  const [resendError, setResendError] = useState('')
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)

  function update(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setResendMessage('')
    setResendError('')
    if (form.password.length < 12) {
      setError('Choose a password with at least 12 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Your passwords do not match.')
      return
    }
    if (!acceptedTerms) {
      setError('Please accept the terms to create your account.')
      return
    }

    setLoading(true)
    try {
      const { data } = await authApi.register(form)
      setSuccess(
        data.emailSent === false
          ? 'Your account was created, but we could not confirm delivery of the verification email. You can request another below.'
          : 'Your account has been created. Check your inbox for the email verification link before signing in.',
      )
      setForm((current) => ({ ...current, password: '', confirmPassword: '' }))
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  async function resendVerification() {
    setResendMessage('')
    setResendError('')
    setResending(true)
    try {
      const { data } = await authApi.resendVerification({ email: form.email })
      setResendMessage(data.message || 'If your account needs verification, a new link has been sent.')
    } catch (requestError) {
      setResendError(getErrorMessage(requestError))
    } finally {
      setResending(false)
    }
  }

  return (
    <AuthCard
      className="register-page"
      eyebrow="Begin your story"
      title="Create Your Account"
      description="A more personal fragrance experience begins here."
      compact
    >
      {error && <AuthNotice tone="error">{error}</AuthNotice>}
      {success && <AuthNotice tone="success">{success}</AuthNotice>}
      {success && (
        <>
          {resendMessage && <AuthNotice tone="success">{resendMessage}</AuthNotice>}
          {resendError && <AuthNotice tone="error">{resendError}</AuthNotice>}
          <button
            type="button"
            className="text-button resend-verification"
            onClick={resendVerification}
            disabled={resending}
          >
            {resending ? 'Sending another link…' : 'Resend verification email'}
          </button>
        </>
      )}
      <form className="auth-form" onSubmit={submit}>
        <div className="form-row">
          <AuthInput
            label="First name"
            name="firstName"
            autoComplete="given-name"
            placeholder="First name"
            value={form.firstName}
            onChange={update}
            maxLength={100}
            required
          />
          <AuthInput
            label="Last name"
            name="lastName"
            autoComplete="family-name"
            placeholder="Last name"
            value={form.lastName}
            onChange={update}
            maxLength={100}
            required
          />
        </div>
        <AuthInput
          label="Email address"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={update}
          maxLength={255}
          required
        />
        <PasswordInput
          label="Password"
          name="password"
          autoComplete="new-password"
          placeholder="At least 12 characters"
          value={form.password}
          onChange={update}
          minLength={12}
          maxLength={72}
          required
        />
        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Enter your password again"
          value={form.confirmPassword}
          onChange={update}
          minLength={12}
          maxLength={72}
          required
        />
        <label className="check-label terms-check">
          <input
            type="checkbox"
            checked={acceptedTerms}
            onChange={(event) => setAcceptedTerms(event.target.checked)}
          />
          <span className="custom-check" aria-hidden="true" />
          <span>
            I agree to the <strong>Terms and Conditions</strong> and <strong>Privacy Policy</strong>
          </span>
        </label>
        <AuthButton type="submit" loading={loading}>
          Create account
        </AuthButton>
      </form>
      <p className="auth-switch">
        Already have an account?{' '}
        <AuthPageLink to="/login">Sign in</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default RegisterPage
