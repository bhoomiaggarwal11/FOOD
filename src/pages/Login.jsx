import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Login() {
  const { showToast } = useAppContext()
  const navigate = useNavigate()

  // useState — form fields
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [errors, setErrors]     = useState({})

  // useEffect — set page title
  useEffect(() => { document.title = 'Sign In — EMBER' }, [])

  function validate() {
    const e = {}
    if (!email.includes('@'))      e.email    = 'Enter a valid email'
    if (password.length < 6)       e.password = 'Password must be 6+ characters'
    return e
  }

  function handleSubmit(evt) {
    evt.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    // Save to localStorage
    localStorage.setItem('ember-user', JSON.stringify({ email, remember }))
    showToast('✅ Welcome back!', '#4caf50')
    navigate('/')
  }

  return (
    <div className="auth-page-split">
      {/* Left image panel — exact original */}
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

      {/* Right form panel */}
      <div className="auth-form-side">
        <div className="auth-form-box">
          <h2>Welcome Back</h2>
          <p className="auth-sub">Sign in to access your orders, Ember coins, and VIP deals.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                type="email"
                className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                id="email"
                placeholder="your@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                type="password"
                className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                id="password"
                placeholder="Enter your password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
              />
              {errors.password && <div className="invalid-feedback">{errors.password}</div>}
            </div>

            <div className="auth-links mb-3">
              <label className="auth-checkbox-label">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={e => setRemember(e.target.checked)}
                  style={{ accentColor: '#D9662C' }}
                />
                <span>Remember me</span>
              </label>
              <a href="#">Forgot Password?</a>
            </div>

            <button type="submit" className="btn btn-primary">Login</button>
          </form>

          <p className="auth-footer-text">
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
