import {
  AuthButton,
  AuthCard,
  AuthNotice,
} from '../AuthComponents.jsx'
import '../../styles/pages/AccountPage.css'

function AccountPage({ user, error, onLogout }) {
  return (
    <AuthCard
      className="account-page"
      eyebrow="Your private account"
      title={`Welcome, ${user.firstName}`}
      description="Your ZEVORAH account is ready. Discover a fragrance that feels unmistakably yours."
    >
      {error && <AuthNotice tone="error">{error}</AuthNotice>}
      <div className="account-summary">
        <span className="account-summary__label">Signed in as</span>
        <span className="account-summary__email">{user.email}</span>
      </div>
      <AuthButton type="button" onClick={onLogout}>
        Sign out
      </AuthButton>
      <p className="auth-footnote">A Scent That Speaks You</p>
    </AuthCard>
  )
}

export default AccountPage
