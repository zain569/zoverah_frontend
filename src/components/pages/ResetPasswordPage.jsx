import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  AuthButton,
  AuthCard,
  AuthNotice,
  AuthPageLink,
  PasswordInput,
  PasswordStrength,
} from '../AuthComponents.jsx'
import { authApi, getErrorMessage } from '../../api/authApi.js'
import '../../styles/pages/ResetPasswordPage.css'

function ResetPasswordPage() {
  const location = useLocation()
  const email = location.state?.email || ''
  const resetToken = location.state?.resetToken || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    if (!resetToken || !email) {
      setError('Your reset session has expired. Request a new reset code.')
      return
    }
    if (password.length < 12) {
      setError('Your password must be at least 12 characters long.')
      return
    }
    if (password !== confirmPassword) {
      setError('Your passwords do not match.')
      return
    }

    setLoading(true)
    try {
      await authApi.resetPassword({
        email,
        resetToken,
        newPassword: password,
        confirmPassword,
      })
      setSuccess('Your password has been updated. You can now sign in with your new password.')
      setPassword('')
      setConfirmPassword('')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthCard
      className="reset-password-page"
      eyebrow="A fresh beginning"
      title="Reset Password"
      description="Choose a new password to secure your ZEVORAH account."
    >
      {error && <AuthNotice tone="error">{error}</AuthNotice>}
      {success && <AuthNotice tone="success">{success}</AuthNotice>}
      <form className="auth-form" onSubmit={submit}>
        <PasswordInput
          label="New password"
          name="newPassword"
          autoComplete="new-password"
          placeholder="At least 12 characters"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={12}
          maxLength={72}
          required
        />
        <PasswordStrength password={password} />
        <PasswordInput
          label="Confirm new password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder="Enter your password again"
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          minLength={12}
          maxLength={72}
          required
        />
        <AuthButton type="submit" loading={loading}>
          Update password
        </AuthButton>
      </form>
      <p className="auth-switch">
        <AuthPageLink to="/login" leading>Back to sign in</AuthPageLink>
      </p>
    </AuthCard>
  )
}

export default ResetPasswordPage
