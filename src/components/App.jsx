import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { AuthLayout } from './AuthComponents.jsx'
import { authApi, getErrorMessage } from '../api/authApi.js'
import '../styles/App.css'

const AccountPage = lazy(() => import('./pages/AccountPage.jsx'))
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage.jsx'))
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'))
const RegisterPage = lazy(() => import('./pages/RegisterPage.jsx'))
const ResetPasswordPage = lazy(() => import('./pages/ResetPasswordPage.jsx'))
const VerifyEmailPage = lazy(() => import('./pages/VerifyEmailPage.jsx'))
const VerifyOtpPage = lazy(() => import('./pages/VerifyOtpPage.jsx'))

function illustrationForPath(pathname) {
  if (pathname === '/forgot-password') return 'envelope'
  if (pathname === '/verify-otp') return 'shield'
  if (pathname === '/reset-password') return 'lock'
  return 'perfume'
}

function AuthRouteFrame() {
  const location = useLocation()
  return (
    <AnimatePresence mode="wait">
      <AuthLayout
        key={`${location.pathname}${location.search}${location.hash}`}
        illustration={illustrationForPath(location.pathname)}
      >
        <Outlet />
      </AuthLayout>
    </AnimatePresence>
  )
}

function PublicRoutes({ user }) {
  return user ? <Navigate to="/account" replace /> : <Outlet />
}

function App() {
  const [user, setUser] = useState(null)
  const [sessionError, setSessionError] = useState('')
  const [checkingSession, setCheckingSession] = useState(true)
  const sessionRequest = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    let active = true
    sessionRequest.current ??= authApi.me()
    sessionRequest.current
      .then(({ data }) => {
        if (active) setUser(data)
      })
      .catch((error) => {
        if (active && error.response?.status !== 401) {
          setSessionError(getErrorMessage(error))
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function logout() {
    setSessionError('')
    try {
      await authApi.logout()
      setUser(null)
      navigate('/login', { replace: true })
    } catch (error) {
      setSessionError(getErrorMessage(error))
    }
  }

  if (checkingSession) {
    return (
      <AuthLayout illustration="perfume">
        <div className="session-loading" role="status" aria-label="Loading account">
          <span className="loading-dot" />
          <span className="loading-dot" />
          <span className="loading-dot" />
        </div>
      </AuthLayout>
    )
  }

  return (
    <Suspense
      fallback={
        <AuthLayout illustration="perfume">
          <div className="session-loading" role="status" aria-label="Loading page">
            <span className="loading-dot" />
            <span className="loading-dot" />
            <span className="loading-dot" />
          </div>
        </AuthLayout>
      }
    >
      <Routes>
        <Route element={<AuthRouteFrame />}>
          <Route element={<PublicRoutes user={user} />}>
            <Route
              path="/login"
              element={
                <LoginPage
                  onLogin={setUser}
                  sessionError={sessionError}
                />
              }
            />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/verify-otp" element={<VerifyOtpPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/verify-email/:token" element={<VerifyEmailPage />} />
          <Route
            path="/account"
            element={
              user
                ? <AccountPage user={user} error={sessionError} onLogout={logout} />
                : <Navigate to="/login" replace />
            }
          />
          <Route
            path="*"
            element={<Navigate to={user ? '/account' : '/login'} replace />}
          />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
