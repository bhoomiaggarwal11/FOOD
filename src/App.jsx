import { useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import CartDrawer from './components/CartDrawer'
import Toast from './components/Toast'
import Home from './pages/Home'
import Explore from './pages/Explore'
import Restaurants from './pages/Restaurants'
import Offers from './pages/Offers'
import Profile from './pages/Profile'
import Login from './pages/Login'
import Signup from './pages/Signup'
import NotFound from './pages/NotFound'

export default function App() {
  const { pathname } = useLocation()
  const isAuth = pathname === '/login' || pathname === '/signup'

  // Keep the branded startup screen visible briefly while the first page paints.
  useEffect(() => {
    const loader = document.getElementById('site-loader')
    if (!loader) return
    // A fast React mount should not make the round loader flash past unnoticed.
    const minimumVisibleMs = 12000
    const remaining = Math.max(0, minimumVisibleMs - window.performance.now())
    const timer = window.setTimeout(() => {
      loader.classList.add('site-loader--hidden')
      window.setTimeout(() => loader.remove(), 450)
    }, remaining)
    return () => window.clearTimeout(timer)
  }, [])

  // Add/remove auth-body class so padding-top:0 applies on auth pages
  useEffect(() => {
    if (isAuth) {
      document.body.classList.add('auth-body')
    } else {
      document.body.classList.remove('auth-body')
    }
  }, [isAuth])

  return (
    <>
      {!isAuth && <Navbar />}
      <CartDrawer />
      <Toast />
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/explore"     element={<Explore />} />
        <Route path="/restaurants/:restaurantId" element={<Restaurants />} />
        <Route path="/restaurants" element={<Restaurants />} />
        <Route path="/offers"      element={<Offers />} />
        <Route path="/profile"     element={<Profile />} />
        <Route path="/login"       element={<Login />} />
        <Route path="/signup"      element={<Signup />} />
        <Route path="*"            element={<NotFound />} />
      </Routes>
    </>
  )
}
