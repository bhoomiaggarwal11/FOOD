import React, { createContext, useContext, useState, useEffect } from 'react'

// ── Context creation ──────────────────────────────────────────────────────────
export const AppContext = createContext(null)

// ── Custom hook so any component can call useAppContext() ─────────────────────
export function useAppContext() {
  return useContext(AppContext)
}

// ── Helper: read / write localStorage safely ─────────────────────────────────
function lsGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}
function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
}

// ── Promises that simulate backend calls ─────────────────────────────────────
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function verifyInventoryPromise(cart) {
  return new Promise((resolve, reject) => {
    if (!cart.length) return reject(new Error('Cart is empty'))
    delay(600).then(() => resolve({ verified: true, count: cart.length }))
  })
}

export function processPaymentPromise(method, amount) {
  return new Promise((resolve) => {
    delay(950).then(() => {
      const txnId = 'TXN-' + Math.floor(100000 + Math.random() * 900000)
      resolve({ status: 'SUCCESS', txnId, method, amount })
    })
  })
}

export function notifyKitchenPromise(orderId) {
  return new Promise((resolve) => {
    delay(750).then(() =>
      resolve({ status: 'ACCEPTED', orderId, kitchen: 'EMBER Fire Pit' })
    )
  })
}

export function assignRiderPromise() {
  return new Promise((resolve) => {
    delay(800).then(() =>
      resolve({ rider: 'Ramesh Verma', rating: '4.9★', vehicle: 'Hero Splendor (DL 3S AB 4210)' })
    )
  })
}

// ── Provider ──────────────────────────────────────────────────────────────────
export function AppProvider({ children }) {
  // ── useState: theme ──────────────────────────────────────────────────────
  const [theme, setTheme] = useState(() => lsGet('ember-theme', 'dark'))
  const [dietFilter, setDietFilter] = useState('all')

  // ── useState: cart array ─────────────────────────────────────────────────
  const [cart, setCart] = useState(() => lsGet('ember-cart', []))

  // ── useState: applied coupon ─────────────────────────────────────────────
  const [coupon, setCoupon] = useState(() => lsGet('ember-coupon', null))

  // ── useState: past orders ────────────────────────────────────────────────
  const [orders, setOrders] = useState(() => lsGet('ember-orders', []))

  // ── useState: cart drawer open/close ────────────────────────────────────
  const [cartOpen, setCartOpen] = useState(false)

  // ── useState: active order being tracked ─────────────────────────────────
  // stage: 'placed' | 'preparing' | 'ontheway' | 'delivered'
  const [activeOrder, setActiveOrder] = useState(() => lsGet('ember-active-order', null))

  // ── useState: toast message ───────────────────────────────────────────────
  const [toast, setToast] = useState(null)

  // ── useEffect: sync theme to localStorage + data-theme attr ──────────────
  // Original CSS uses html[data-theme="light"] selector
  useEffect(() => {
    lsSet('ember-theme', theme)
    if (theme === 'light') {
      document.documentElement.setAttribute('data-theme', 'light')
    } else {
      document.documentElement.removeAttribute('data-theme')
    }
  }, [theme])

  // ── useEffect: sync cart to localStorage ─────────────────────────────────
  useEffect(() => {
    lsSet('ember-cart', cart)
  }, [cart])

  // ── useEffect: sync coupon to localStorage ────────────────────────────────
  useEffect(() => {
    lsSet('ember-coupon', coupon)
  }, [coupon])

  // ── useEffect: sync orders to localStorage ────────────────────────────────
  useEffect(() => {
    lsSet('ember-orders', orders)
  }, [orders])

  // ── useEffect: sync activeOrder to localStorage ───────────────────────────
  useEffect(() => {
    if (activeOrder) lsSet('ember-active-order', activeOrder)
    else localStorage.removeItem('ember-active-order')
  }, [activeOrder])

  // ── useEffect: auto-advance order stage every ~12s ────────────────────────
  useEffect(() => {
    if (!activeOrder || activeOrder.stage === 'delivered') return
    const NEXT = { placed: 'preparing', preparing: 'ontheway', ontheway: 'delivered' }
    const DELAY = { placed: 12000, preparing: 15000, ontheway: 18000 }
    const t = setTimeout(() => {
      setActiveOrder(prev => prev ? { ...prev, stage: NEXT[prev.stage] } : null)
    }, DELAY[activeOrder.stage] || 12000)
    return () => clearTimeout(t)
  }, [activeOrder?.stage])

  // ── useEffect: auto-dismiss toast ────────────────────────────────────────
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  // ── Cart helpers ──────────────────────────────────────────────────────────
  function makeId(name) {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  function addToCart(name, price, img) {
    const id = makeId(name)
    setCart((prev) => {
      const existing = prev.find((i) => i.id === id)
      if (existing) {
        return prev.map((i) => (i.id === id ? { ...i, img: i.img || img, qty: i.qty + 1 } : i))
      }
      return [...prev, { id, name, price, img, qty: 1 }]
    })
    showToast('🛒 Added: ' + name, '#D9662C')
  }

  function changeQty(id, delta) {
    setCart((prev) => {
      const updated = prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i
      )
      return updated.filter((i) => i.qty > 0)
    })
  }

  function clearCart() {
    setCart([])
    setCoupon(null)
  }

  // ── Coupon helpers ────────────────────────────────────────────────────────
  const COUPONS = {
    EMBER40:    { percent: 40, max: 200, label: '40% OFF up to ₹200' },
    MIDNIGHT:   { percent: 25, max: 150, label: '25% OFF Midnight Deal' },
    SWEETFEAST: { percent: 15, max: 100, label: '15% OFF + Free Dessert' },
  }

  function applyCoupon(code) {
    const c = COUPONS[code?.toUpperCase().trim()]
    if (!c) { showToast('Invalid coupon. Try EMBER40 or MIDNIGHT', '#e74c3c'); return }
    setCoupon({ code: code.toUpperCase(), ...c })
    showToast('🎉 Coupon applied! ' + c.label, '#4caf50')
  }

  function removeCoupon() {
    setCoupon(null)
    showToast('Coupon removed', '#8C8175')
  }

  // ── Totals ────────────────────────────────────────────────────────────────
  const itemTotal = cart.reduce((s, i) => s + i.price * i.qty, 0)
  const discount  = coupon ? Math.min(coupon.max, Math.round(itemTotal * coupon.percent / 100)) : 0
  const delivery  = itemTotal >= 199 || itemTotal === 0 ? 0 : 30
  const taxes     = itemTotal > 0 ? 35 : 0
  const grandTotal = Math.max(0, itemTotal - discount + taxes + delivery)
  const cartCount  = cart.reduce((s, i) => s + i.qty, 0)

  // ── Toast helper ──────────────────────────────────────────────────────────
  function showToast(msg, color = '#D9662C') {
    setToast({ msg, color })
  }

  // ── Checkout via Promise chain ────────────────────────────────────────────
  async function submitOrder(address, payMethod) {
    try {
      showToast('🔍 Verifying inventory…', '#8C8175')
      await verifyInventoryPromise(cart)

      showToast('💳 Processing payment…', '#8C8175')
      const payment = await processPaymentPromise(payMethod, grandTotal)

      const orderId = 'ORD-' + Date.now()
      showToast('🍳 Notifying kitchen…', '#8C8175')
      await notifyKitchenPromise(orderId)

      showToast('🛵 Assigning rider…', '#8C8175')
      const rider = await assignRiderPromise()

      const newOrder = {
        id: orderId,
        items: [...cart],
        total: grandTotal,
        txnId: payment.txnId,
        method: payMethod,
        address,
        rider: rider.rider,
        vehicle: rider.vehicle,
        date: new Date().toLocaleString(),
        status: 'On the way',
      }

      setOrders((prev) => [newOrder, ...prev])
      clearCart()
      showToast('✅ Order placed! ' + orderId, '#4caf50')
      // Start live tracking for this order
      setActiveOrder({ ...newOrder, stage: 'placed' })
      return newOrder
    } catch (err) {
      showToast('❌ ' + err.message, '#e74c3c')
      throw err
    }
  }

  const value = {
    theme, setTheme, dietFilter, setDietFilter,
    cart, addToCart, changeQty, clearCart, cartCount,
    cartTotal: itemTotal,
    coupon, applyCoupon, removeCoupon,
    itemTotal, discount, delivery, taxes, grandTotal,
    orders,
    activeOrder, setActiveOrder,
    cartOpen, setCartOpen,
    toast, showToast,
    submitOrder,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
