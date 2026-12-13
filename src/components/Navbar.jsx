import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'

export default function Navbar() {
  const { theme, setTheme, dietFilter, setDietFilter, cartCount, itemTotal, setCartOpen, user, isLoggedIn, logoutUser, showToast } = useAppContext()
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const navRef = useRef(null)
  const mobileNavRef = useRef(null)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!menuOpen) return undefined

    function closeOnOutsidePointer(event) {
      if (!navRef.current?.contains(event.target) && !mobileNavRef.current?.contains(event.target)) {
        setMenuOpen(false)
      }
    }
    function closeOnEscape(event) {
      if (event.key === 'Escape') setMenuOpen(false)
    }

    document.addEventListener('pointerdown', closeOnOutsidePointer)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePointer)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [menuOpen])

  function submitSearch(event) {
    event.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    navigate(`/explore?q=${encodeURIComponent(query)}`)
    setMenuOpen(false)
  }

  function toggleTheme() {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  return (
    <>
      <nav ref={navRef}>
        <Link to="/" className="wordmark">EMBER</Link>

        {/* Desktop nav links */}
        <div className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          <NavLink to="/explore">Explore</NavLink>
          <NavLink to="/restaurants">Restaurants</NavLink>
          <NavLink to="/offers">Offers</NavLink>
        </div>

        {/* Search box */}
        <form className="nav-search-box" onSubmit={submitSearch} role="search">
          <button type="submit" className="nav-search-submit" aria-label="Search">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>
          <input
            type="search"
            placeholder="Search biryani, pizza, burgers..."
            aria-label="Search dishes"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </form>

        <div className="nav-right">
          {/* Veg toggle — purely visual, state tracked internally */}
          <VegToggle dietFilter={dietFilter} setDietFilter={setDietFilter} />

          {/* Theme toggle — React-driven, same HTML as original */}
          <label className="theme-toggle" title="Toggle Theme" aria-label="Toggle Theme" onClick={toggleTheme} style={{ cursor: 'pointer' }}>
            {theme === 'dark' ? (
              <svg className="theme-icon-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            ) : (
              <svg className="theme-icon-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(45deg)', color: '#D9662C' }}>
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            )}
          </label>

          {/* Profile */}
          <NavLink to="/profile" className="nav-profile-btn" title="My Profile" aria-label="Profile">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <circle cx="12" cy="10" r="3.2"/>
              <path d="M6.2 18.8C7.5 16.5 9.6 15.2 12 15.2C14.4 15.2 16.5 16.5 17.8 18.8"/>
            </svg>
          </NavLink>

          {isLoggedIn ? (
            <NavLink to="/profile" className="nav-user-pill" title="View your profile">
              <span className="nav-user-avatar">
                {(user?.name || user?.email || 'E').trim().charAt(0).toUpperCase()}
              </span>
              <span className="nav-user-name">
                {(user?.name || user?.email?.split('@')[0] || 'Account').split(' ')[0]}
              </span>
            </NavLink>
          ) : (
            <NavLink to="/login" className="nav-auth-btn">Sign In</NavLink>
          )}

          <NavLink to="/explore" className="btn btn-primary">Order now</NavLink>

          {/* Hamburger */}
          <button
            className={`hamburger${menuOpen ? ' open' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            <span/><span/><span/>
          </button>
        </div>
      </nav>

      {/* Mobile nav */}
      <div
        ref={mobileNavRef}
        className={`mobile-nav${menuOpen ? ' open' : ''}`}
        onClick={() => setMenuOpen(false)}
        onMouseLeave={() => setMenuOpen(false)}
      >
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/explore">Explore</NavLink>
        <NavLink to="/restaurants">Restaurants</NavLink>
        <NavLink to="/offers">Offers</NavLink>
        <NavLink to="/profile">Profile</NavLink>
        {isLoggedIn ? (
          <button
            type="button"
            className="mobile-nav-logout"
            onClick={() => {
              logoutUser()
              showToast('Signed out', '#8C8175')
              navigate('/login')
            }}
          >
            Log Out
          </button>
        ) : (
          <>
            <NavLink to="/login">Sign In</NavLink>
            <NavLink to="/signup">Register</NavLink>
          </>
        )}
      </div>

      {/* Floating cart — exact original HTML structure */}
      {cartCount > 0 && (
        <div className="floating-cart" title="View Cart" onClick={() => setCartOpen(true)}>
          <div className="cart-left">
            <span className="cart-icon">🛒</span>
            <div className="cart-text">
              <span className="cart-count">{cartCount} Item{cartCount !== 1 ? 's' : ''} Added</span>
              <span className="cart-price">₹{itemTotal}</span>
            </div>
          </div>
          <span className="cart-cta">Checkout →</span>
        </div>
      )}
    </>
  )
}

/* Veg toggle — exact original HTML, state stays local */
function VegToggle({ dietFilter, setDietFilter }) {
  const nextFilter = { all: 'veg', veg: 'nonveg', nonveg: 'all' }
  return (
    <label className="veg-toggle" data-filter={dietFilter} title={`Diet filter: ${dietFilter === 'all' ? 'all dishes' : dietFilter === 'veg' ? 'vegetarian only' : 'non-vegetarian only'}`} aria-label={`Diet filter: ${dietFilter}; click to change`}>
      <input
        type="checkbox"
        className="veg-check"
        checked={dietFilter === 'nonveg'}
        onChange={() => setDietFilter(nextFilter[dietFilter] || 'all')}
        aria-label="Cycle diet filter"
      />
      <span className="veg-symbol veg-icon" title="Vegetarian">
        <span className="symbol-box"><span className="symbol-circle"/></span>
      </span>
      <div className="veg-toggle__track">
        <div className="veg-toggle__thumb"/>
      </div>
      <span className="veg-symbol nonveg-icon" title="Non-Vegetarian">
        <span className="symbol-box"><span className="symbol-triangle"/></span>
      </span>
    </label>
  )
}
