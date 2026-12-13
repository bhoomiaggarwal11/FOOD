import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import OrderTracker from '../components/OrderTracker'

export default function Profile() {
  const {
    user,
    isLoggedIn,
    updateProfile,
    logoutUser,
    orders,
    theme,
    setTheme,
    dietFilter,
    setDietFilter,
    cartCount,
    grandTotal,
    setCartOpen,
    addToCart,
    activeOrder,
    setActiveOrder,
    showToast,
  } = useAppContext()
  const navigate = useNavigate()

  const [section, setSection] = useState('orders')
  const [focusField, setFocusField] = useState(null)
  const [copiedCode, setCopiedCode] = useState(false)

  // Editable profile form state synced with AppContext / localStorage
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    city: user?.city || '',
    pincode: user?.pincode || '',
    address: user?.address || '',
  })
  const [errors, setErrors] = useState({})
  const [justSaved, setJustSaved] = useState(false)

  const nameRef = useRef(null)
  const emailRef = useRef(null)
  const addressRef = useRef(null)

  useEffect(() => {
    document.title = 'My Profile & Orders — EMBER'
  }, [])

  // Keep form synced if user logs in / changes externally
  useEffect(() => {
    setForm({
      name: user?.name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      city: user?.city || '',
      pincode: user?.pincode || '',
      address: user?.address || '',
    })
  }, [user])

  // Focus requested field when jumping from Hero Card quick links
  useEffect(() => {
    if (section !== 'account' || !focusField) return
    const refs = { name: nameRef, email: emailRef, address: addressRef }
    const target = refs[focusField]?.current
    if (target) {
      target.focus()
      target.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    setFocusField(null)
  }, [section, focusField])

  const totalSpent = orders.reduce((s, o) => s + o.total, 0)
  const emberCoins = orders.length * 50

  if (!isLoggedIn) {
    return (
      <div className="profile-wrap profile-wrap--signed-out">
        <div className="profile-signed-out-card">
          <div className="signed-out-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M20 21a8 8 0 0 0-16 0" />
            </svg>
          </div>
          <h1>Sign in to view your profile</h1>
          <p>Sign in or create an account to save your delivery address, view orders, and manage preferences.</p>
          <div className="signed-out-actions">
            <Link to="/login" state={{ from: '/profile' }} className="btn btn-primary">
              Sign In
            </Link>
            <Link to="/signup" className="order-btn-ghost">
              Create Account
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const initials = (user?.name || user?.email || 'E')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  const fullAddress = [user?.address, user?.city, user?.pincode].filter(Boolean).join(', ')
  const profileIncomplete = !user?.email || !user?.address

  function jumpToEdit(field) {
    setSection('account')
    setFocusField(field)
  }

  function handleFieldChange(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }))
    setJustSaved(false)
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  function handleSaveProfile(e) {
    e.preventDefault()
    const nextErrors = {}
    if (form.name.trim() && form.name.trim().length < 2) {
      nextErrors.name = 'Name must be at least 2 characters'
    }
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address'
    }
    if (form.phone.trim() && form.phone.replace(/\D/g, '').length < 10) {
      nextErrors.phone = 'Enter a valid 10-digit phone number'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    updateProfile({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      city: form.city.trim(),
      pincode: form.pincode.trim(),
      address: form.address.trim(),
    })

    setJustSaved(true)
    showToast('Profile saved!', '#4caf50')
  }

  function handleCopyRefer() {
    navigator.clipboard?.writeText('EMBER-AK25').catch(() => {})
    setCopiedCode(true)
    showToast('Referral code copied: EMBER-AK25', '#D9662C')
    window.setTimeout(() => setCopiedCode(false), 2000)
  }

  function handleReorder(order) {
    order.items.forEach((item) => {
      for (let i = 0; i < (item.qty || 1); i++) {
        addToCart(item.name, item.price, item.img)
      }
    })
    setCartOpen(true)
  }

  return (
    <>
      <div className="profile-wrap">
        {/* ── Hero Card ── */}
        <section className="profile-hero-card">
          <div className="profile-hero-top">
            <div className="profile-user-info">
              <div className="profile-avatar-large" aria-hidden="true">
                {initials}
              </div>

              <div className="profile-user-details">
                <div className="profile-name-row">
                  <h1>{user?.name || 'Your Ember Profile'}</h1>
                  {isLoggedIn ? (
                    <span className="membership-badge">EMBER MEMBER</span>
                  ) : (
                    <Link to="/login" className="membership-badge membership-badge--guest">
                      Guest · Sign in
                    </Link>
                  )}
                </div>

                <div className="profile-user-meta">
                  <button
                    type="button"
                    className={`profile-meta-chip${user?.email ? '' : ' is-empty'}`}
                    onClick={() => jumpToEdit('email')}
                    title={user?.email ? 'Edit email address' : 'Add your email address'}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                    </svg>
                    <span>{user?.email || '+ Add email address'}</span>
                  </button>

                  <button
                    type="button"
                    className={`profile-meta-chip${fullAddress ? '' : ' is-empty'}`}
                    onClick={() => jumpToEdit('address')}
                    title={fullAddress ? 'Edit delivery address' : 'Add a delivery address'}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                      <circle cx="12" cy="10" r="3" />
                    </svg>
                    <span>{fullAddress || '+ Add delivery address'}</span>
                  </button>

                  {user?.phone && (
                    <button
                      type="button"
                      className="profile-meta-chip"
                      onClick={() => jumpToEdit('name')}
                      title="Edit phone number"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                      </svg>
                      <span>{user.phone}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="profile-hero-actions">
              <button
                type="button"
                className="profile-edit-btn"
                onClick={() => jumpToEdit('name')}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                </svg>
                Edit Profile
              </button>
              {!isLoggedIn && (
                <Link to="/login" className="btn btn-primary profile-signin-cta">
                  Sign In
                </Link>
              )}
            </div>
          </div>

          {/* Stats Row */}
          <div className="profile-stats-row">
            <div className="p-stat-box">
              <div className="p-stat-head">
                <span className="p-stat-label">Total Orders</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
              </div>
              <div className="p-stat-num">{orders.length}</div>
            </div>

            <div className="p-stat-box">
              <div className="p-stat-head">
                <span className="p-stat-label">Total Spent</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                  <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
                </svg>
              </div>
              <div className="p-stat-num">₹{totalSpent}</div>
            </div>

            <div className="p-stat-box">
              <div className="p-stat-head">
                <span className="p-stat-label">Ember Coins</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v10" />
                  <path d="M15 9.5a3 3 0 0 0-6 0c0 1.5 1.5 2 3 2.5s3 1 3 2.5a3 3 0 0 1-6 0" />
                </svg>
              </div>
              <div className="p-stat-num p-stat-num--accent">{emberCoins}</div>
            </div>

            <button
              type="button"
              className="p-stat-box p-stat-box--interactive"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              title="Click to switch theme"
            >
              <div className="p-stat-head">
                <span className="p-stat-label">Appearance</span>
                {theme === 'light' ? (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                  </svg>
                ) : (
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                  </svg>
                )}
              </div>
              <div className="p-stat-num">{theme === 'light' ? 'Light' : 'Dark'}</div>
            </button>
          </div>
        </section>

        {/* ── Content Grid ── */}
        <div className="profile-content-grid">
          {/* Sidebar */}
          <aside className="profile-sidebar">
            <div className="profile-side-card">
              <button
                type="button"
                className={`p-nav-link${section === 'orders' ? ' active' : ''}`}
                onClick={() => setSection('orders')}
              >
                <svg className="p-nav-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span>My Orders</span>
                {orders.length > 0 && <span className="p-nav-count">{orders.length}</span>}
              </button>

              <button
                type="button"
                className={`p-nav-link${section === 'account' ? ' active' : ''}`}
                onClick={() => setSection('account')}
              >
                <svg className="p-nav-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="8" r="4" />
                  <path d="M20 21a8 8 0 0 0-16 0" />
                </svg>
                <span>Account Info</span>
                {profileIncomplete && <span className="p-nav-dot" title="Complete your email & address" />}
              </button>

              <button
                type="button"
                className={`p-nav-link${section === 'preferences' ? ' active' : ''}`}
                onClick={() => setSection('preferences')}
              >
                <svg className="p-nav-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span>Preferences</span>
              </button>

              {isLoggedIn ? (
                <button
                  type="button"
                  className="p-nav-link text-danger"
                  onClick={() => {
                    logoutUser()
                    showToast('Signed out', '#8C8175')
                    navigate('/login')
                  }}
                >
                  <svg className="p-nav-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  <span>Log Out</span>
                </button>
              ) : (
                <Link to="/login" className="p-nav-link p-nav-link--signin">
                  <svg className="p-nav-svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" />
                    <line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  <span>Sign In</span>
                </Link>
              )}
            </div>

            {/* Loyalty Card */}
            <div className="profile-wallet-box">
              <div className="wallet-top">
                <h4>Ember Coins</h4>
                <span className="wallet-tier">Rewards</span>
              </div>
              <div className="wallet-balance">{emberCoins}</div>
              <p className="wallet-sub">Worth ₹{Math.floor(emberCoins / 10)} on your next order</p>
              <button type="button" className="refer-code-pill" onClick={handleCopyRefer} title="Click to copy referral code">
                <span>{copiedCode ? 'Copied!' : 'Refer code'}</span>
                <strong>EMBER-AK25</strong>
              </button>
            </div>
          </aside>

          {/* Main Section */}
          <main>
            {/* ── Orders ── */}
            {section === 'orders' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <div>
                    <h2>My Orders</h2>
                    <p className="p-sec-sub">Track active deliveries or reorder your favorites</p>
                  </div>
                  <span className="p-count-badge">{orders.length} {orders.length === 1 ? 'order' : 'orders'}</span>
                </div>

                {orders.length === 0 ? (
                  <div className="profile-empty-state">
                    <div className="empty-icon-wrap">
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                        <path d="M3 6h18" />
                        <path d="M16 10a4 4 0 0 1-8 0" />
                      </svg>
                    </div>
                    <h3>No orders yet</h3>
                    <p>When you place an order, you can track it live right here.</p>
                    <Link to="/explore" className="btn btn-primary">
                      Explore Menu
                    </Link>
                  </div>
                ) : (
                  <div className="orders-history-list">
                    {orders.map((order) => {
                      const isActive = activeOrder?.id === order.id
                      const statusLabel = isActive
                        ? activeOrder.stage === 'placed'
                          ? 'Order Placed'
                          : activeOrder.stage === 'preparing'
                            ? 'Preparing'
                            : activeOrder.stage === 'ontheway'
                              ? 'On the Way'
                              : 'Delivered'
                        : order.status

                      return (
                        <article
                          key={order.id}
                          className={`order-history-card${isActive ? ' is-live' : ''}`}
                        >
                          <div className="order-card-top">
                            <div>
                              <span className="order-id-chip">{order.id}</span>
                              <div className="order-id-date">{order.date}</div>
                            </div>
                            <div className="order-badges">
                              {isActive && <span className="order-live-pill">LIVE</span>}
                              <span className="order-status-badge">{statusLabel}</span>
                            </div>
                          </div>

                          <div className="order-items-chips">
                            {order.items.map((item) => (
                              <span key={item.id} className="order-item-chip">
                                {item.name} × {item.qty}
                              </span>
                            ))}
                          </div>

                          {isActive && (
                            <div className="order-tracker-wrap">
                              <OrderTracker order={activeOrder} compact />
                            </div>
                          )}

                          <div className="order-card-bottom">
                            <div className="order-meta-info">
                              <span className="order-total-price">₹{order.total}</span>
                              <span className="order-pay-method">{order.method}</span>
                              {order.address && <span className="order-addr-tag">{order.address}</span>}
                            </div>

                            <div className="order-actions">
                              {!isActive && order.status !== 'Delivered' && (
                                <button
                                  type="button"
                                  className="order-btn-outline"
                                  onClick={() => setActiveOrder({ ...order, stage: 'ontheway' })}
                                >
                                  Track
                                </button>
                              )}
                              <button
                                type="button"
                                className="order-btn-ghost"
                                onClick={() => handleReorder(order)}
                              >
                                Reorder
                              </button>
                            </div>
                          </div>
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── Account Info (Editable + LocalStorage Saved) ── */}
            {section === 'account' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <div>
                    <h2>Account Info</h2>
                    <p className="p-sec-sub">Your details are saved locally and used during checkout</p>
                  </div>
                  {justSaved && <span className="saved-pill">Saved</span>}
                </div>

                {!isLoggedIn && (
                  <div className="profile-guest-banner">
                    <div>
                      <strong>Using guest profile</strong>
                      <p>Changes are saved in this browser. Sign in or create an account to keep them synced.</p>
                    </div>
                    <div className="profile-guest-actions">
                      <Link to="/login" className="order-btn-outline">Sign In</Link>
                      <Link to="/signup" className="btn btn-primary" style={{ padding: '7px 14px', fontSize: 12 }}>Sign Up</Link>
                    </div>
                  </div>
                )}

                <form onSubmit={handleSaveProfile} noValidate>
                  <div className="profile-form-grid">
                    <div className="p-input-group">
                      <label htmlFor="prof-name">Full Name</label>
                      <input
                        ref={nameRef}
                        id="prof-name"
                        type="text"
                        className={`p-input${errors.name ? ' is-invalid' : ''}`}
                        placeholder="e.g. Bhoomi Aggarwal"
                        value={form.name}
                        onChange={(e) => handleFieldChange('name', e.target.value)}
                      />
                      {errors.name && <span className="p-error">{errors.name}</span>}
                    </div>

                    <div className="p-input-group">
                      <label htmlFor="prof-email">Email Address</label>
                      <input
                        ref={emailRef}
                        id="prof-email"
                        type="email"
                        className={`p-input${errors.email ? ' is-invalid' : ''}`}
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) => handleFieldChange('email', e.target.value)}
                      />
                      {errors.email && <span className="p-error">{errors.email}</span>}
                    </div>

                    <div className="p-input-group">
                      <label htmlFor="prof-phone">Phone Number</label>
                      <input
                        id="prof-phone"
                        type="tel"
                        className={`p-input${errors.phone ? ' is-invalid' : ''}`}
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={(e) => handleFieldChange('phone', e.target.value)}
                      />
                      {errors.phone && <span className="p-error">{errors.phone}</span>}
                    </div>

                    <div className="p-input-group">
                      <label htmlFor="prof-city">City / Area</label>
                      <input
                        id="prof-city"
                        type="text"
                        className="p-input"
                        placeholder="e.g. South Delhi"
                        value={form.city}
                        onChange={(e) => handleFieldChange('city', e.target.value)}
                      />
                    </div>

                    <div className="p-input-group p-input-group--full">
                      <label htmlFor="prof-address">Delivery Address</label>
                      <textarea
                        ref={addressRef}
                        id="prof-address"
                        rows={3}
                        className="p-input p-textarea"
                        placeholder="Flat / House no., Building, Street, Landmark"
                        value={form.address}
                        onChange={(e) => handleFieldChange('address', e.target.value)}
                      />
                    </div>

                    <div className="p-input-group">
                      <label htmlFor="prof-pincode">Pincode</label>
                      <input
                        id="prof-pincode"
                        type="text"
                        className="p-input"
                        placeholder="e.g. 110016"
                        value={form.pincode}
                        onChange={(e) => handleFieldChange('pincode', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="profile-form-footer">
                    <button type="submit" className="btn btn-primary profile-save-btn">
                      Save Changes
                    </button>
                    <button
                      type="button"
                      className="order-btn-ghost"
                      onClick={() => {
                        setForm({
                          name: user?.name || '',
                          email: user?.email || '',
                          phone: user?.phone || '',
                          city: user?.city || '',
                          pincode: user?.pincode || '',
                          address: user?.address || '',
                        })
                        setErrors({})
                      }}
                    >
                      Discard
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* ── Preferences ── */}
            {section === 'preferences' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <div>
                    <h2>Preferences</h2>
                    <p className="p-sec-sub">Customize your browsing experience — saved automatically</p>
                  </div>
                </div>

                <div className="preferences-stack">
                  <div className="profile-preference-row">
                    <div>
                      <h3>Appearance</h3>
                      <p>Switch between Ember's dark hearth palette and crisp daylight mode.</p>
                    </div>
                    <div className="pref-segmented">
                      <button
                        type="button"
                        className={`pref-seg-btn${theme === 'dark' ? ' active' : ''}`}
                        onClick={() => setTheme('dark')}
                      >
                        Dark
                      </button>
                      <button
                        type="button"
                        className={`pref-seg-btn${theme === 'light' ? ' active' : ''}`}
                        onClick={() => setTheme('light')}
                      >
                        Light
                      </button>
                    </div>
                  </div>

                  <div className="profile-preference-row">
                    <div>
                      <h3>Default Diet Filter</h3>
                      <p>Choose which dishes are highlighted across Home and Explore.</p>
                    </div>
                    <div className="pref-segmented">
                      {[
                        { id: 'all', label: 'All' },
                        { id: 'veg', label: 'Veg' },
                        { id: 'nonveg', label: 'Non-Veg' },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          className={`pref-seg-btn${dietFilter === opt.id ? ' active' : ''}`}
                          onClick={() => setDietFilter(opt.id)}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Floating cart */}
      {cartCount > 0 && (
        <div className="floating-cart" title="View Cart" onClick={() => setCartOpen(true)}>
          <div className="cart-left">
            <span className="cart-icon">🛒</span>
            <div className="cart-text">
              <span className="cart-count">{cartCount} Item{cartCount !== 1 ? 's' : ''} Added</span>
              <span className="cart-price">₹{grandTotal}</span>
            </div>
          </div>
          <span className="cart-cta">Checkout →</span>
        </div>
      )}
    </>
  )
}
