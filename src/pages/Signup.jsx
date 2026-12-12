import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Signup() {
  const { showToast } = useAppContext()
  const navigate = useNavigate()

  // useState — form fields
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [errors, setErrors] = useState({})

  // useEffect — set page title
  useEffect(() => { document.title = 'Create Account — EMBER' }, [])

  function set(field, val) { setForm(prev => ({ ...prev, [field]: val })) }

  function validate() {
    const e = {}
    if (form.name.trim().length < 2)     e.name    = 'Name must be 2+ characters'
    if (!form.email.includes('@'))        e.email   = 'Enter a valid email'
    if (form.phone.length < 10)          e.phone   = 'Enter a valid phone number'
    if (form.password.length < 6)        e.password = 'Password must be 6+ characters'
    if (form.password !== form.confirm)  e.confirm  = 'Passwords do not match'
    return e
  }

  function handleSubmit(evt) {
    evt.preventDefault()
    const e = validate()
    if (Object.keys(e).length) { setErrors(e); return }
    localStorage.setItem('ember-user', JSON.stringify({ name: form.name, email: form.email, phone: form.phone }))
    showToast('🎉 Account created! Welcome to EMBER', '#4caf50')
    navigate('/login')
  }

  return (
    <div className="auth-page-split">
      {/* Left image panel */}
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

      {/* Right form panel */}
      <div className="auth-form-side">
        <div className="auth-form-box">
          <h2>Create Account</h2>
          <p className="auth-sub">Join the Flame Club and get 50% OFF on your first order.</p>

          <form onSubmit={handleSubmit} noValidate>
            {[
              { id: 'name',     label: 'Full Name', type: 'text',     ph: 'Full Name',    field: 'name' },
              { id: 'email',    label: 'Email',      type: 'email',    ph: 'Email',        field: 'email' },
              { id: 'phone',    label: 'Phone',      type: 'tel',      ph: 'Phone',        field: 'phone' },
              { id: 'password', label: 'Password',   type: 'password', ph: 'Password',     field: 'password' },
              { id: 'confirm',  label: 'Confirm Password', type: 'password', ph: 'Confirm Password', field: 'confirm' },
            ].map(({ id, label, type, ph, field }) => (
              <div className="mb-3" key={id}>
                <label className="form-label" htmlFor={id}>{label}</label>
                <input
                  type={type}
                  className={`form-control ${errors[field] ? 'is-invalid' : ''}`}
                  id={id}
                  placeholder={ph}
                  value={form[field]}
                  onChange={e => set(field, e.target.value)}
                  required
                />
                {errors[field] && <div className="invalid-feedback">{errors[field]}</div>}
              </div>
            ))}

            <button type="submit" className="btn btn-primary">Create Account</button>
          </form>

          <p className="auth-footer-text">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
