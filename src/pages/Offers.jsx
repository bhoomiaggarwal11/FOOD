import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

// Coupon data — exact same as original offers.html
const COUPONS = [
  { code: 'FIRSTBITE',  val: '50% OFF', label: 'Welcome Gift',       title: 'Flat 50% discount on 1st order',    desc: 'Valid for all new users across any restaurant. Maximum discount up to ₹150.', min: '₹199' },
  { code: 'EMBER40',    val: '40% OFF', label: 'Weekend Special',    title: '40% OFF on all coal kitchens',       desc: 'Applicable on Biryani, Burgers, Tandoor, and Wood-fired Pizzas. Max discount ₹200.', min: '₹499' },
  { code: 'FREEDEL',    val: 'FREE',    label: 'Delivery Pass',      title: 'Zero Delivery Fee',                  desc: 'Enjoy free doorstep delivery on every order above ₹249 within 10 km.', min: '₹249' },
  { code: 'PARTYPACK',  val: '₹300 OFF',label: 'Party Feast',        title: 'Flat ₹300 OFF on group orders',      desc: 'Planning a gathering? Save big on mega platters.', min: '₹999' },
  { code: 'MIDNIGHT',   val: '25% OFF', label: 'Late Night Craving', title: '25% OFF between 11 PM – 4 AM',       desc: 'Valid only on orders placed between 11 PM and 4 AM. Max discount ₹150.', min: '₹299' },
  { code: 'SWEETFEAST', val: '15% OFF', label: 'Dessert Lover',      title: '15% OFF + Free Dessert',             desc: 'On dessert category orders above ₹499. Free dessert added automatically.', min: '₹499' },
]

const REDEEM_STEPS = [
  { icon: '🛒', badge: 'Step 1', title: 'Add to Cart',    desc: 'Browse our menu and add your favourite dishes.' },
  { icon: '🎟️', badge: 'Step 2', title: 'Enter Coupon',   desc: 'Type the coupon code in the promo field at checkout.' },
  { icon: '✅', badge: 'Step 3', title: 'Instant Savings', desc: 'Discount is applied instantly before you pay.' },
  { icon: '🔥', badge: 'Step 4', title: 'Enjoy Your Meal', desc: 'Your order is confirmed and on its way!' },
]

const BANK_OFFERS = [
  { icon: '💳', name: 'HDFC Bank',  pill: '10% Cashback', desc: 'On credit & debit card payments above ₹499. Up to ₹100 per transaction.' },
  { icon: '🏦', name: 'SBI Cards',  pill: '5% Cashback',  desc: 'On all SBI credit card orders every Thursday.' },
  { icon: '📱', name: 'Paytm UPI',  pill: '₹50 OFF',      desc: 'Flat ₹50 off on first Paytm UPI payment above ₹299.' },
  { icon: '⚡', name: 'PhonePe',    pill: '₹30 Cashback', desc: 'Instant ₹30 cashback on PhonePe transactions every day.' },
]

export default function Offers() {
  const { applyCoupon, setCartOpen, cartCount, grandTotal } = useAppContext()

  // useEffect — set page title on mount
  useEffect(() => { document.title = 'Deals & Offers — EMBER' }, [])

  function handleClaim(code) {
    applyCoupon(code)
    setCartOpen(true)
  }

  return (
    <>
      {/* Page Hero — exact original */}
      <section className="page-hero">
        <p className="eyebrow">Deals &amp; Coupons</p>
        <h1>Exclusive Offers &amp; Promos</h1>
        <p className="hero-sub">
          Save big on your next feast with handpicked discount vouchers, weekend specials, and payment partner cashback.
        </p>
      </section>

      {/* Hero offer banner — exact original */}
      <section className="offer" style={{ margin: 0 }}>
        <div className="offer-bg">
          <img
            src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1600&q=80&auto=format&fit=crop"
            alt="Offer background"
            loading="lazy"
          />
        </div>
        <div className="offer-content">
          <p className="eyebrow">Weekend Special Promo</p>
          <div className="offer-num">40%</div>
          <h2 className="offer-title">Off your next feast.</h2>
          <p className="offer-sub">
            Use coupon code{' '}
            <strong style={{ color: '#D9662C', background: 'rgba(217,102,44,0.15)', padding: '2px 8px', borderRadius: 4 }}>
              EMBER40
            </strong>{' '}
            at checkout. Valid on orders above ₹499.
          </p>
          <Link to="/explore" className="btn btn-primary">Order Now &amp; Save</Link>
        </div>
      </section>

      {/* Coupon grid — rendered from COUPONS array */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Available Coupons</h2>
          <span className="eyebrow">Apply at checkout</span>
        </div>
        <div className="coupon-grid">
          {COUPONS.map((c) => (
            <div className="coupon-card" key={c.code}>
              <div className="coupon-top">
                <div>
                  <div className="coupon-val">{c.val}</div>
                  <span style={{ fontSize: 11, color: '#8C8175', textTransform: 'uppercase', letterSpacing: 1 }}>{c.label}</span>
                </div>
                <span className="coupon-tag">{c.code}</span>
              </div>
              <div className="coupon-info">
                <h3 className="coupon-title">{c.title}</h3>
                <p className="coupon-desc">{c.desc}</p>
              </div>
              <div className="coupon-bottom">
                <span>Min. order: {c.min}</span>
                <button className="coupon-apply-btn" onClick={() => handleClaim(c.code)}>
                  Use Code →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How to redeem — from array */}
      <section className="redeem-section">
        <div className="section-head">
          <h2 className="section-title">How to Redeem</h2>
          <span className="eyebrow">4 easy steps</span>
        </div>
        <div className="redeem-steps-grid">
          {REDEEM_STEPS.map((s) => (
            <div className="redeem-card" key={s.badge}>
              <div className="redeem-top">
                <span className="redeem-badge">{s.badge}</span>
                <div className="redeem-icon">{s.icon}</div>
              </div>
              <div className="redeem-title">{s.title}</div>
              <p className="redeem-desc">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Bank offers — from array */}
      <section className="section">
        <div className="section-head">
          <h2 className="section-title">Bank &amp; Wallet Offers</h2>
          <span className="eyebrow">Extra cashback</span>
        </div>
        <div className="bank-grid">
          {BANK_OFFERS.map((b) => (
            <div className="bank-card" key={b.name}>
              <div className="bank-head">
                <div className="bank-icon-box">{b.icon}</div>
                <div>
                  <div className="bank-name">{b.name}</div>
                  <span className="bank-disc-pill">{b.pill}</span>
                </div>
              </div>
              <p className="bank-desc">{b.desc}</p>
            </div>
          ))}
        </div>
      </section>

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
