import { useState } from 'react'
import { useAppContext } from '../context/AppContext'

const ADDRESSES = [
  { id: 'home', label: '🏠 Home', sub: 'Flat B-402, Royal Palms, Green Park Main, South Delhi' },
  { id: 'work', label: '🏢 Work / Office', sub: 'Tower 5, DLF Cyber City, Phase 2, Gurugram' },
]

const PAYMENTS = [
  { id: 'UPI (Google Pay / PhonePe)', label: '⚡ UPI', sub: 'Google Pay · PhonePe · Paytm — Instant & Secure' },
  { id: 'Cash on Delivery',           label: '💵 Cash on Delivery', sub: 'Pay cash or scan QR when rider arrives' },
  { id: 'Credit / Debit Card',        label: '💳 Card', sub: 'Visa · Mastercard · RuPay · Amex' },
]

const STEPS = [
  { key: 'verify',  icon: '🔍', label: 'Verifying your order…'    },
  { key: 'payment', icon: '💳', label: 'Processing payment…'      },
  { key: 'kitchen', icon: '🍳', label: 'Notifying kitchen…'       },
  { key: 'rider',   icon: '🛵', label: 'Assigning delivery rider…'},
]

export default function CheckoutModal({ onClose }) {
  const { grandTotal, submitOrder, cart, itemTotal, discount, delivery, taxes, coupon, user } = useAppContext()

  const savedAddrText = [user?.address, user?.city, user?.pincode].filter(Boolean).join(', ')
  const addressOptions = savedAddrText
    ? [{ id: savedAddrText, label: '📍 Saved Address', sub: savedAddrText }, ...ADDRESSES]
    : ADDRESSES

  const [address, setAddress] = useState(() => addressOptions[0]?.id || 'home')
  const [payment, setPayment] = useState('UPI (Google Pay / PhonePe)')
  const [phase, setPhase]     = useState('form')   // 'form' | 'processing' | 'success'
  const [doneSteps, setDone]  = useState([])
  const [activeStep, setActive] = useState(null)
  const [order, setOrder]     = useState(null)

  async function handlePlace() {
    setPhase('processing')
    setDone([])

    const stepKeys = ['verify', 'payment', 'kitchen', 'rider']
    for (const key of stepKeys) {
      setActive(key)
      await new Promise(r => setTimeout(r, key === 'payment' ? 950 : 650))
      setDone(prev => [...prev, key])
    }
    setActive(null)

    const result = await submitOrder(address, payment)
    setOrder(result)
    setPhase('success')
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && phase !== 'processing' && onClose()}>
      <div className="modal-card">

        {/* ── FORM ── */}
        {phase === 'form' && (
          <>
            <div className="modal-head">
              <h3>Delivery & Payment</h3>
              <button className="close-btn" onClick={onClose}>✕</button>
            </div>

            <div className="checkout-step-title">📍 1. Delivery Address</div>
            {addressOptions.map(a => (
              <label
                key={a.id}
                className={`checkout-option${address === a.id ? ' selected' : ''}`}
              >
                <input type="radio" name="addr" checked={address === a.id} onChange={() => setAddress(a.id)} />
                <div>
                  <div className="opt-label">{a.label}</div>
                  <div className="opt-sub">{a.sub}</div>
                </div>
              </label>
            ))}

            <div className="checkout-step-title" style={{ marginTop: 22 }}>💳 2. Payment Method</div>
            {PAYMENTS.map(p => (
              <label
                key={p.id}
                className={`checkout-option${payment === p.id ? ' selected' : ''}`}
              >
                <input type="radio" name="pay" checked={payment === p.id} onChange={() => setPayment(p.id)} />
                <div>
                  <div className="opt-label">{p.label}</div>
                  <div className="opt-sub">{p.sub}</div>
                </div>
              </label>
            ))}

            {/* Bill summary */}
            <div style={{ marginTop: 22, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
              <div className="bill-row"><span>Item Total</span><span>₹{itemTotal}</span></div>
              {discount > 0 && <div className="bill-row green-row"><span>Coupon ({coupon?.code})</span><span>− ₹{discount}</span></div>}
              <div className="bill-row">
                <span>Delivery</span>
                {delivery === 0 ? <span style={{ color: '#4caf50', fontWeight: 700 }}>FREE 🎉</span> : <span>₹{delivery}</span>}
              </div>
              <div className="bill-row"><span>Taxes & Packaging</span><span>₹{taxes}</span></div>
            </div>

            <div className="checkout-summary">
              <span>Total to Pay</span>
              <span style={{ color: '#D9662C', fontSize: 22, fontFamily: "'Fraunces', serif" }}>₹{grandTotal}</span>
            </div>

            <button className="checkout-btn" onClick={() => setPhase('payment')}>
              Proceed to Pay ₹{grandTotal} →
            </button>
          </>
        )}

        {/* ── PAYMENT PAGE ── */}
        {phase === 'payment' && (
          <>
            <div className="modal-head">
              <h3>Review & Pay</h3>
              <button className="close-btn" onClick={onClose} aria-label="Close checkout">✕</button>
            </div>
            <div className="checkout-step-title">🔒 Payment method</div>
            <div className="checkout-option selected">
              <div>
                <div className="opt-label">{PAYMENTS.find((method) => method.id === payment)?.label}</div>
                <div className="opt-sub">{PAYMENTS.find((method) => method.id === payment)?.sub}</div>
              </div>
            </div>
            <div style={{ marginTop: 18, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 16 }}>
              <div className="bill-row"><span>{cart.length} item{cart.length === 1 ? '' : 's'}</span><span>₹{itemTotal}</span></div>
              {discount > 0 && <div className="bill-row green-row"><span>Coupon ({coupon?.code})</span><span>− ₹{discount}</span></div>}
              <div className="bill-row"><span>Delivery & taxes</span><span>₹{delivery + taxes}</span></div>
              <div className="checkout-summary" style={{ marginBottom: 0 }}>
                <span>Total</span>
                <span style={{ color: '#D9662C', fontSize: 22, fontFamily: "'Fraunces', serif" }}>₹{grandTotal}</span>
              </div>
            </div>
            <p className="payment-demo-note">Demo checkout — no real payment will be taken.</p>
            <button className="checkout-btn" onClick={handlePlace}>
              {payment === 'Cash on Delivery' ? 'Confirm Order' : `Pay ₹${grandTotal} securely`} 🔥
            </button>
            <button className="browse-menu-btn" style={{ width: '100%', marginTop: 10 }} onClick={() => setPhase('form')}>
              ← Back to delivery details
            </button>
          </>
        )}

        {/* ── PROCESSING ── */}
        {phase === 'processing' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>⏳</div>
              <h3 style={{ fontFamily: "'Fraunces', serif", fontSize: 22, color: 'var(--text)', margin: '0 0 6px' }}>Placing your order</h3>
              <p style={{ fontSize: 13, color: 'var(--muted)' }}>Please wait, do not close this window</p>
            </div>
            <div className="processing-steps-list">
              {STEPS.map(s => {
                const isDone   = doneSteps.includes(s.key)
                const isActive = activeStep === s.key
                return (
                  <div key={s.key} className={`processing-step${isActive ? ' active' : ''}${isDone ? ' done' : ''}`}>
                    {isDone ? '✓' : isActive ? <span className="step-spinner" /> : <span style={{ opacity: 0.3 }}>○</span>}
                    <span>{s.icon} {s.label}</span>
                  </div>
                )
              })}
            </div>
          </>
        )}

        {/* ── SUCCESS ── */}
        {phase === 'success' && order && (
          <div className="order-success">
            <span className="success-emoji">🎉</span>
            <h2>Order Confirmed!</h2>
            <p className="order-id">{order.id}</p>
            <p className="success-detail">Txn ID: {order.txnId}</p>
            <p className="success-detail">Payment: {order.method}</p>
            <div className="success-rider">
              <div className="rider-avatar-sm">RV</div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{order.rider} <span style={{ color: '#D9662C', fontSize: 12 }}>⭐ 4.9</span></div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>{order.vehicle}</div>
              </div>
            </div>
            <p className="success-detail" style={{ marginBottom: 20 }}>{order.date}</p>
            <button className="checkout-btn" onClick={onClose}>Done ✓</button>
          </div>
        )}

      </div>
    </div>
  )
}
