import { useState } from 'react'
import { useAppContext } from '../context/AppContext'
import CheckoutModal from './CheckoutModal'
import { allDishes, categories } from '../data/dishes'

const dishesByName = new Map(allDishes.map((dish) => [dish.name.toLowerCase(), dish]))

function CartItemImage({ item }) {
  const dish = dishesByName.get(item.name.toLowerCase())
  const categoryImage = categories.find((category) => category.id === dish?.category)?.img
  const primaryImage = item.img || dish?.img || categoryImage
  const [useFallback, setUseFallback] = useState(false)
  const [failed, setFailed] = useState(false)
  const src = useFallback ? categoryImage : primaryImage

  if (!src || failed) return <div className="cart-item-ph" aria-label={`${item.name} image unavailable`}>🍽️</div>

  return (
    <img
      src={src}
      alt={item.name}
      className="cart-item-img"
      onError={() => {
        if (!useFallback && categoryImage && primaryImage !== categoryImage) setUseFallback(true)
        else setFailed(true)
      }}
    />
  )
}

export default function CartDrawer() {
  const {
    cart, changeQty,
    coupon, applyCoupon, removeCoupon,
    itemTotal, discount, delivery, taxes, grandTotal, cartCount,
    cartOpen, setCartOpen,
  } = useAppContext()

  const [couponInput, setCouponInput] = useState('')
  const [checkoutOpen, setCheckoutOpen] = useState(false)

  if (!cartOpen && !checkoutOpen) return null

  return (
    <>
      {cartOpen && <>
      {/* Backdrop */}
      <div className="cart-backdrop-overlay" onClick={() => setCartOpen(false)} />

      {/* Drawer */}
      <aside className="cart-drawer-box" role="dialog" aria-label="Your cart">

        {/* Header */}
        <div className="drawer-header">
          <h3>
            <span>🛒</span>
            Your Order
            <span className="drawer-count-pill">{cartCount} Item{cartCount !== 1 ? 's' : ''}</span>
          </h3>
          <button className="drawer-close-btn" onClick={() => setCartOpen(false)} aria-label="Close cart">✕</button>
        </div>

        {/* Items list */}
        <div className="drawer-items">
          {cart.length === 0 ? (
            <div className="drawer-empty">
              <div style={{ fontSize: 48 }}>🛒</div>
              <p>Your cart is empty</p>
              <small>Good food is always cooking! Add something.</small>
            </div>
          ) : (
            <>
              {cart.map((item) => (
                <div className="cart-item-row" key={item.id}>
                  <CartItemImage item={item} />
                  <div className="cart-item-info">
                    <p className="cart-item-name">{item.name}</p>
                    <span className="cart-item-price">₹{item.price * item.qty}</span>
                    {item.qty > 1 && <span className="cart-item-each">(₹{item.price} each)</span>}
                  </div>
                  <div className="dish-stepper">
                    <button onClick={() => changeQty(item.id, -1)} aria-label="Decrease">−</button>
                    <span className="stepper-qty">{item.qty}</span>
                    <button onClick={() => changeQty(item.id, 1)} aria-label="Increase">+</button>
                  </div>
                </div>
              ))}

              {/* Coupon */}
              <div className="coupon-box-inner">
                <div className="coupon-box-title">🎟️ Apply Promo Code</div>
                {coupon ? (
                  <div className="coupon-applied-tag">
                    <span>✓ {coupon.code} — {coupon.label}</span>
                    <button onClick={removeCoupon}>✕</button>
                  </div>
                ) : (
                  <>
                    <div className="coupon-row-wrap">
                      <input
                        type="text"
                        className="coupon-input"
                        placeholder="Enter code (e.g. EMBER40)"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        onKeyDown={(e) => e.key === 'Enter' && applyCoupon(couponInput)}
                      />
                      <button className="coupon-btn" onClick={() => applyCoupon(couponInput)}>Apply</button>
                    </div>
                    <div className="coupon-quick-chips">
                      {['EMBER40', 'MIDNIGHT', 'SWEETFEAST'].map((c) => (
                        <span key={c} className="coupon-quick-chip" onClick={() => applyCoupon(c)}>{c}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer — bill summary */}
        <div className="drawer-footer">
          <div className="bill-row"><span>Item Total</span><span>₹{itemTotal}</span></div>
          {discount > 0 && (
            <div className="bill-row green-row">
              <span>Coupon ({coupon?.code})</span><span>− ₹{discount}</span>
            </div>
          )}
          <div className="bill-row">
            <span>Delivery Partner Fee</span>
            {delivery === 0
              ? <span style={{ color: '#4caf50', fontWeight: 700 }}>FREE 🎉</span>
              : <span>₹{delivery}</span>}
          </div>
          <div className="bill-row"><span>Govt. Taxes & Packaging</span><span>₹{taxes}</span></div>
          <div className="bill-row total-row">
            <span>To Pay</span>
            <span style={{ color: '#D9662C' }}>₹{grandTotal}</span>
          </div>

          {cart.length > 0 ? (
            <button
              className="proceed-btn"
              onClick={() => { setCartOpen(false); setCheckoutOpen(true) }}
            >
              Proceed to Checkout (₹{grandTotal}) →
            </button>
          ) : (
            <button className="browse-menu-btn" onClick={() => setCartOpen(false)}>
              Browse Menu →
            </button>
          )}
        </div>
      </aside>
      </>}

      {checkoutOpen && <CheckoutModal onClose={() => setCheckoutOpen(false)} />}
    </>
  )
}
