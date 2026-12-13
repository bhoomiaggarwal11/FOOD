import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Signup() {
  const { showToast, registerUser } = useAppContext()
  const navigate = useNavigate()

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})
  const [authError, setAuthError] = useState('')

  useEffect(() => { document.title = 'Create Account — EMBER' }, [])

  function set(field, val) {
    setForm((prev) => ({ ...prev, [field]: val }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
    if (authError) setAuthError('')
  }

  function validate() {
    const e = {}
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address'
    const digits = form.phone.replace(/\D/g, '')
    if (digits.length < 10) e.phone = 'Enter a valid 10-digit phone number'
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match'
    return e
  }

  function handleSubmit(evt) {
    evt.preventDefault()
    setAuthError('')
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) return

    const res = registerUser({
      name: form.name,
      email: form.email,
      phone: form.phone,
      password: form.password,
    })

    if (!res.ok) {
      setAuthError(res.error)
      if (res.code === 'ACCOUNT_EXISTS') {
        setErrors((prev) => ({ ...prev, email: 'Account already exists with this email' }))
      }
      return
    }

    showToast('Account created! Welcome to EMBER', '#4caf50')
    navigate('/profile')
  }

  return (
    <div className="auth-page-split">
      <div className="auth-image">
        <div className="auth-top-bar">
          <Link to="/">EMBER</Link>
        </div>
        <img
          src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&q=85&auto=format&fit=crop"
          alt="Flame grilled food"
        />
        <div className="auth-branding">
          <h1>EMBER</h1>
          <p>Eat. Fire. Repeat.</p>
        </div>
      </div>

      <div className="auth-form-side">
        <div className="auth-form-box">
          <h2>Create Account</h2>
          <p className="auth-sub">Join the Flame Club and save your profile, addresses, and orders.</p>

          {authError && (
            <div className="auth-alert">
              {authError}{' '}
              <Link to="/login" style={{ color: '#D9662C', fontWeight: 700, textDecoration: 'underline' }}>
                Sign In →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            {[
              { id: 'name', label: 'Full Name', type: 'text', ph: 'Bhoomi Aggarwal', field: 'name' },
              { id: 'email', label: 'Email', type: 'email', ph: 'you@example.com', field: 'email' },
              { id: 'phone', label: 'Phone', type: 'tel', ph: '+91 98765 43210', field: 'phone' },
              { id: 'password', label: 'Password', type: 'password', ph: 'Minimum 6 characters', field: 'password' },
              { id: 'confirm', label: 'Confirm Password', type: 'password', ph: 'Re-enter password', field: 'confirm' },
            ].map(({ id, label, type, ph, field }) => (
              <div className="mb-3" key={id}>
                <label className="form-label" htmlFor={id}>{label}</label>
                <input
                  type={type}
                  className={`form-control ${errors[field] ? 'is-invalid' : ''}`}
                  id={id}
                  placeholder={ph}
                  value={form[field]}
                  onChange={(e) => set(field, e.target.value)}
                  required
                />
                {errors[field] && <div className="invalid-feedback">{errors[field]}</div>}
              </div>
            ))}

            <button type="submit" className="btn btn-primary">Create Account</button>
          </form>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
