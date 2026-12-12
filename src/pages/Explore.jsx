import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import DishCard from '../components/DishCard'
import { allDishes } from '../data/dishes'

// Section groupings matching original explore.html
const MENU_SECTIONS = [
  { id: 'biryani',      title: 'Dum Biryani & Rice',           eyebrow: 'Slow cooked over fragrant coal' },
  { id: 'pizza',        title: 'Woodfired Pizzas & Pastas',    eyebrow: 'Neapolitan style, 400°C stone' },
  { id: 'burgers',      title: 'Smash Burgers & Sandwiches',   eyebrow: 'Double smashed, never frozen' },
  { id: 'tandoor',      title: 'Tandoor & Kebabs',             eyebrow: 'Skewered & charred in clay ovens' },
  { id: 'north-indian', title: 'Royal Curries',                eyebrow: 'Slow-simmered gravies' },
  { id: 'pasta',        title: 'Pastas & Risottos',            eyebrow: 'Al-dente, every time' },
  { id: 'street-food',  title: 'Rolls, Chaat & Street Bites',  eyebrow: 'Street-style, elevated' },
  { id: 'healthy',      title: 'Artisan Bowls & Salads',       eyebrow: 'Clean, nourishing, delicious' },
  { id: 'desserts',     title: 'Desserts & Shakes',            eyebrow: 'Sweet endings' },
  { id: 'sushi',        title: 'Sushi & Asian',                eyebrow: 'Fresh from the ocean' },
]

export default function Explore() {
  const { setCartOpen, cartCount, grandTotal, dietFilter } = useAppContext()
  const [searchParams] = useSearchParams()

  // useState — active sort
  const [sort, setSort] = useState('relevance')

  // useState — search query
  const [search, setSearch] = useState(searchParams.get('q') || '')

  // useState — active filter pill (for the pill bar)
  const [activePill, setActivePill] = useState(searchParams.get('cat') || 'biryani')

  // useEffect — set page title
  useEffect(() => {
    document.title = 'Explore Menu — EMBER'
  }, [])

  // useEffect — sync URL param to pill
  useEffect(() => {
    const cat = searchParams.get('cat')
    if (cat) setActivePill(cat)
  }, [searchParams])

  useEffect(() => {
    setSearch(searchParams.get('q') || '')
  }, [searchParams])

  // Sort function
  function sortDishes(dishes) {
    if (sort === 'price-asc')  return [...dishes].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...dishes].sort((a, b) => b.price - a.price)
    if (sort === 'rating')     return [...dishes].sort((a, b) => b.rating - a.rating)
    return dishes
  }

  // Filter by search
  function filterDishes(dishes) {
    const query = search.trim().toLowerCase()
    return dishes.filter((dish) => {
      const matchesDiet = dietFilter === 'all' || (dietFilter === 'veg' ? dish.veg : !dish.veg)
      const matchesSearch = !query || `${dish.name} ${dish.desc} ${dish.category}`.toLowerCase().includes(query)
      return matchesDiet && matchesSearch
    })
  }

  // Get dishes for a section
  function getSectionDishes(categoryId) {
    return sortDishes(filterDishes(allDishes.filter(d => d.category === categoryId)))
  }

  return (
    <>
      {/* Page Hero */}
      <section className="page-hero" style={{ paddingTop: 60 }}>
        <p className="eyebrow">Full culinary catalog</p>
        <h1>Explore Our Menu</h1>
        <p className="hero-sub">
          From slow dum-cooked biryanis to wood-fired artisan pizzas — every dish crafted over live fire &amp; glowing coal.
        </p>
      </section>

      {/* Controls bar — exact original structure */}
      <div className="controls-bar">
        {/* Category filter pills */}
        <div className="filter-bar" aria-label="Browse menu categories">
          {[
            ['biryani', 'Biryani'], ['pizza', 'Pizza & Pasta'], ['burgers', 'Burgers'],
            ['tandoor', 'Tandoor'], ['north-indian', 'Curries'], ['street-food', 'Rolls & Chaat'],
            ['healthy', 'Bowls'], ['desserts', 'Desserts'],
          ].map(([id, label], index) => (
            <a key={id} href={`#${id}`} className={`filter-pill ${activePill === id ? 'active' : ''}`} onClick={() => setActivePill(id)}>
              <span className="pill-index">{String(index + 1).padStart(2, '0')}</span>{label}
            </a>
          ))}
        </div>

        {/* Sort bar */}
        <div className="sort-bar-wrap">
          <div className="sort-header">
            <div className="sort-title-group">
              <svg className="sort-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" y1="6" x2="20" y2="6"></line>
                <line x1="7" y1="12" x2="17" y2="12"></line>
                <line x1="10" y1="18" x2="14" y2="18"></line>
              </svg>
              <span className="sort-label">Sort:</span>
            </div>
            <div className="sort-chips">
              {[
                { key: 'relevance',  label: 'Featured' },
                { key: 'price-asc',  label: 'Price: Low to high' },
                { key: 'price-desc', label: 'Price: High to low' },
                { key: 'rating',     label: 'Top rated' },
              ].map(s => (
                <button
                  key={s.key}
                  className={`sort-btn ${sort === s.key ? 'active' : ''}`}
                  onClick={() => setSort(s.key)}
                >
                  <span className="sort-indicator" aria-hidden="true">{sort === s.key ? '✓' : ''}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="search-wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: '8px 14px', marginTop: 8 }}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            type="text"
            placeholder="Search dishes…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background: 'none', border: 'none', color: 'var(--text)', fontSize: 14, outline: 'none', width: '100%' }}
            aria-label="Search dishes"
          />
        </div>
      </div>

      {/* Menu sections — each category as a section, images from array */}
      {MENU_SECTIONS.map((sec, idx) => {
        const dishes = getSectionDishes(sec.id)
        if (dishes.length === 0) return null
        return (
          <section
            className={`section ${idx % 2 === 1 ? 'section-alt' : ''}`}
            id={sec.id}
            key={sec.id}
          >
            <div className="section-head">
              <div>
                <h2 className="section-title">{sec.title}</h2>
                <span className="eyebrow">{sec.eyebrow}</span>
              </div>
              <span className="dish-count-badge" style={{ fontSize: 12, color: 'var(--muted)' }}>{dishes.length} dishes</span>
            </div>
            <div className={`menu-grid dishes-grid${search.trim() ? ' search-results-grid' : ''}`}>
              {dishes.map(dish => (
                <DishCard key={dish.id} dish={dish} />
              ))}
            </div>
          </section>
        )
      })}

      {filterDishes(allDishes).length === 0 && (
        <div className="menu-empty-state">
          <span>🍽️</span>
          <h2>No dishes found</h2>
          <p>Try a different search or switch the diet filter back to all dishes.</p>
        </div>
      )}

      {/* Floating Cart */}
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
