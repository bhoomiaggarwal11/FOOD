import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Login() {
  const { showToast, loginUser, resetPassword } = useAppContext()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')
  const [authErrorCode, setAuthErrorCode] = useState('')

  // Forgot password inline mode
  const [resetMode, setResetMode] = useState(false)
  const [newPassword, setNewPassword] = useState('')

  useEffect(() => {
    document.title = resetMode ? 'Reset Password — EMBER' : 'Sign In — EMBER'
  }, [resetMode])

  function validateLogin() {
    const e = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter a valid email address'
    if (password.length < 6) e.password = 'Password must be at least 6 characters'
    return e
  }

  function validateReset() {
    const e = {}
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) e.email = 'Enter your registered email address'
    if (newPassword.length < 6) e.newPassword = 'New password must be at least 6 characters'
    return e
  }

  function handleSubmit(evt) {
    evt.preventDefault()
    setAuthError('')
    setAuthErrorCode('')
    const e = validateLogin()
    setErrors(e)
    if (Object.keys(e).length) return

    const res = loginUser({ email, password, remember })
    if (!res.ok) {
      setAuthError(res.error)
      setAuthErrorCode(res.code || '')
      if (res.code === 'NO_ACCOUNT') {
        setErrors((prev) => ({ ...prev, email: 'No account found for this email' }))
      } else if (res.code === 'WRONG_PASSWORD') {
        setErrors((prev) => ({ ...prev, password: 'Incorrect password' }))
      }
      return
    }
    const firstName = res.user?.name ? `, ${res.user.name.split(' ')[0]}` : ''
    showToast(`Welcome back${firstName}!`, '#4caf50')
    navigate(location.state?.from || '/profile')
  }

  function handleResetSubmit(evt) {
    evt.preventDefault()
    setAuthError('')
    const e = validateReset()
    setErrors(e)
    if (Object.keys(e).length) return

    const res = resetPassword(email, newPassword)
    if (!res.ok) {
      setAuthError(res.error)
      return
    }
    setPassword(newPassword)
    setNewPassword('')
    setResetMode(false)
    showToast('Password updated! You can sign in now.', '#4caf50')
  }

  return (
    <div className="auth-page-split">
      <div className="auth-image">
        <div className="auth-top-bar">
          <Link to="/">EMBER</Link>
        </div>
        <img
          src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=1200&q=85&auto=format&fit=crop"
          alt="Signature Burger"
        />
        <div className="auth-branding">
          <h1>EMBER</h1>
          <p>Eat. Fire. Repeat.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-box">
          {!resetMode ? (
            <>
              <h2>Welcome Back</h2>
              <p className="auth-sub">Sign in to access your saved profile, orders, and Ember coins.</p>

              {authError && (
                <div className="auth-alert">
                  {authError}{' '}
                  {authErrorCode === 'NO_ACCOUNT' && (
                    <Link to="/signup" style={{ color: '#D9662C', fontWeight: 700, textDecoration: 'underline' }}>
                      Sign Up →
                    </Link>
                  )}
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    id="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: '' })) }}
                    required
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="password">Password</label>
                  <div className="password-input-wrap">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                      id="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setErrors((prev) => ({ ...prev, password: '' })) }}
                      required
                    />
                    <button
                      type="button"
                      className="password-toggle-btn"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                  {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                </div>

                <div className="auth-links mb-3">
                  <label className="auth-checkbox-label">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      style={{ accentColor: '#D9662C' }}
                    />
                    <span>Remember me</span>
                  </label>
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => { setResetMode(true); setAuthError(''); setErrors({}) }}
                  >
                    Forgot Password?
                  </button>
                </div>

                <button type="submit" className="btn btn-primary">Sign In</button>
              </form>

              <p className="auth-footer-text">
                Don't have an account? <Link to="/signup">Sign Up</Link>
              </p>
            </>
          ) : (
            <>
              <h2>Reset Password</h2>
              <p className="auth-sub">Enter your account email and choose a new password.</p>

              {authError && (
                <div className="auth-alert">
                  {authError}{' '}
                  {authErrorCode === 'NO_ACCOUNT' && (
                    <Link to="/signup" style={{ color: '#D9662C', fontWeight: 700, textDecoration: 'underline' }}>
                      Sign Up →
                    </Link>
                  )}
                </div>
              )}

              <form onSubmit={handleResetSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label" htmlFor="reset-email">Registered Email</label>
                  <input
                    type="email"
                    className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                    id="reset-email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setErrors((prev) => ({ ...prev, email: '' })) }}
                    required
                  />
                  {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="reset-password">New Password</label>
                  <input
                    type="password"
                    className={`form-control ${errors.newPassword ? 'is-invalid' : ''}`}
                    id="reset-password"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setErrors((prev) => ({ ...prev, newPassword: '' })) }}
                    required
                  />
                  {errors.newPassword && <div className="invalid-feedback">{errors.newPassword}</div>}
                </div>

                <button type="submit" className="btn btn-primary">Update Password</button>
              </form>

              <p className="auth-footer-text">
                Remembered it?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => { setResetMode(false); setAuthError(''); setErrors({}) }}
                >
                  Back to Sign In
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
