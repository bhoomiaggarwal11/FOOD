import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import OrderTracker from '../components/OrderTracker'

export default function Profile() {
  const { orders, theme, setTheme, cartCount, grandTotal, setCartOpen, activeOrder, setActiveOrder } = useAppContext()
  const navigate = useNavigate()

  // useState — active sidebar section
  const [section, setSection] = useState('orders')

  // useEffect — set page title on mount
  useEffect(() => { document.title = 'My Profile & Orders — EMBER' }, [])

  const user = (() => {
    try { return JSON.parse(localStorage.getItem('ember-user')) || {} } catch { return {} }
  })()

  const totalSpent = orders.reduce((s, o) => s + o.total, 0)

  return (
    <>
      <div className="profile-wrap">

        {/* ── Hero Card ── */}
        <div className="profile-hero-card">
          <div className="profile-user-info">
            <div className="profile-avatar-large">
              {(user.name || 'E').trim().split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase()}
            </div>
            <div className="profile-user-details">
              <h1>
                {user.name || 'Your Ember profile'}
                <span className="membership-badge">EMBER MEMBER</span>
              </h1>
              <div className="profile-user-meta">
                <span>✉️ {user.email || 'Add your email in Account Info'}</span>
                <span>📍 {user.city || user.address || 'Add a delivery address'}</span>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="profile-stats-row">
            {[
              { num: orders.length, label: 'Total Orders' },
              { num: `₹${totalSpent}`, label: 'Total Spent' },
              { num: '250', label: 'Ember Coins' },
              { num: theme === 'light' ? '☀️ Light' : '🌙 Dark', label: 'Theme' },
            ].map((s) => (
              <div className="p-stat-box" key={s.label}>
                <div className="p-stat-num">{s.num}</div>
                <div className="p-stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Content grid ── */}
        <div className="profile-content-grid">

          {/* Sidebar nav */}
          <div>
            <div className="profile-side-card">
              {[
                { id: 'orders',  icon: '📦', label: 'My Orders' },
                { id: 'account', icon: '👤', label: 'Account Info' },
                { id: 'preferences', icon: '⚙️', label: 'Preferences' },
              ].map((item) => (
                <button
                  key={item.id}
                  className={`p-nav-link${section === item.id ? ' active' : ''}`}
                  onClick={() => setSection(item.id)}
                  style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
                >
                  <span className="p-nav-icon">{item.icon}</span>
                  {item.label}
                </button>
              ))}
              <button
                className="p-nav-link text-danger"
                onClick={() => { localStorage.removeItem('ember-user'); navigate('/login') }}
                style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer', color: '#e74c3c' }}
              >
                <span className="p-nav-icon">🚪</span> Log Out
              </button>
            </div>

            {/* Wallet box */}
            <div className="profile-wallet-box">
              <h4>🔥 Ember Coins</h4>
              <div className="wallet-balance">250</div>
              <p style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 10 }}>Worth ₹25 on your next order</p>
              <div className="refer-code-pill">
                <span>Refer code</span>
                <strong>EMBER-AK25</strong>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div>

            {/* Orders */}
            {section === 'orders' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700 }}>My Orders</h2>
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{orders.length} orders</span>
                </div>
                {orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--muted)' }}>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📦</div>
                    <p style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>No orders yet</p>
                    <Link to="/explore" className="btn btn-primary" style={{ marginTop: 16, display: 'inline-block' }}>
                      Order Now →
                    </Link>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                    {orders.map((order) => {
                      const isActive = activeOrder?.id === order.id
                      return (
                      <div key={order.id} style={{ background: 'var(--surface)', border: `1px solid ${isActive ? 'rgba(217,102,44,0.5)' : 'var(--border)'}`, borderRadius: 10, padding: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#D9662C', fontFamily: 'monospace' }}>{order.id}</span>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {isActive && (
                              <span style={{ background: 'rgba(217,102,44,0.15)', border: '1px solid #D9662C', color: '#D9662C', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, animation: 'livePulse 2s infinite' }}>
                                🔴 LIVE
                              </span>
                            )}
                            <span style={{ background: 'rgba(76,175,80,0.12)', border: '1px solid #4caf50', color: '#4caf50', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20 }}>
                              {isActive ? (activeOrder.stage === 'placed' ? 'Order Placed' : activeOrder.stage === 'preparing' ? 'Preparing' : activeOrder.stage === 'ontheway' ? 'On the Way' : 'Delivered') : order.status}
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                          {order.items.map((item) => (
                            <span key={item.id} style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 6, padding: '3px 10px', fontSize: 12 }}>
                              {item.name} × {item.qty}
                            </span>
                          ))}
                        </div>
                        {/* Compact live tracker for active order */}
                        {isActive && (
                          <div style={{ marginBottom: 12 }}>
                            <OrderTracker order={activeOrder} compact />
                          </div>
                        )}
                        <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--muted)', flexWrap: 'wrap', alignItems: 'center' }}>
                          <span>💳 {order.method}</span>
                          <span style={{ fontWeight: 700, color: 'var(--text)' }}>₹{order.total}</span>
                          {!isActive && order.status !== 'Delivered' && (
                            <button
                              onClick={() => setActiveOrder({ ...order, stage: 'ontheway' })}
                              style={{ background: 'rgba(217,102,44,0.1)', border: '1px solid #D9662C', color: '#D9662C', borderRadius: 20, padding: '3px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer' }}
                            >
                              Track →
                            </button>
                          )}
                          <span style={{ marginLeft: 'auto', fontSize: 12 }}>{order.date}</span>
                        </div>
                      </div>
                    )})}
                  </div>
                )}
              </div>
            )}

            {/* Account info */}
            {section === 'account' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700 }}>Account Info</h2>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 0, border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                  {[
                    ['Name',   user.name  || 'Not added'],
                    ['Email',  user.email || 'Not added'],
                    ['Phone',  user.phone || 'Not added'],
                    ['Delivery address', user.address || 'Not added'],
                    ['Theme',  theme === 'light' ? '☀️ Light Mode' : '🌙 Dark Mode'],
                    ['Orders', orders.length],
                    ['Spent',  `₹${totalSpent}`],
                  ].map(([label, val]) => (
                    <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border)', fontSize: 14 }}>
                      <span style={{ color: 'var(--muted)' }}>{label}</span>
                      <span style={{ fontWeight: 600 }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Preferences */}
            {section === 'preferences' && (
              <div className="profile-section-card">
                <div className="p-sec-head">
                  <h2 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, fontWeight: 700 }}>Preferences</h2>
                </div>
                <div className="profile-preference-row">
                  <div>
                    <h3>Appearance</h3>
                    <p>Choose the Ember theme that feels comfortable to browse.</p>
                  </div>
                  <button className="profile-theme-button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
                    Switch to {theme === 'light' ? 'dark' : 'light'} mode
                  </button>
                </div>
              </div>
            )}

          </div>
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
