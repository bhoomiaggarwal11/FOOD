import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import DishCard from '../components/DishCard'
import { allDishes, restaurants } from '../data/dishes'

export default function Restaurants() {
  const { restaurantId } = useParams()
  const { cartCount, grandTotal, setCartOpen } = useAppContext()
  const restaurant = restaurants.find((item) => item.id === restaurantId)
  const menu = restaurant?.menuIds
    .map((id) => allDishes.find((dish) => dish.id === id))
    .filter(Boolean) || []

  useEffect(() => {
    document.title = restaurant ? `${restaurant.name} Menu — EMBER` : 'Top Restaurants — EMBER'
  }, [restaurant])

  return (
    <>
      {restaurantId && restaurant ? (
        <>
          <section className="restaurant-detail-hero">
            <img src={restaurant.img} alt={`${restaurant.name} restaurant`} />
            <div className="restaurant-detail-shade" />
            <div className="restaurant-detail-copy">
              <Link to="/restaurants" className="restaurant-back-link">← All restaurants</Link>
              <div className="restaurant-detail-pills">
                <span>★ {restaurant.rating}</span>
                <span>🕐 {restaurant.time}</span>
                <span>{restaurant.offer}</span>
              </div>
              <h1>{restaurant.name}</h1>
              <p>{restaurant.cuisine}</p>
              <div className="restaurant-detail-meta">
                <span>📍 {restaurant.distance}</span>
                <span>{restaurant.cost}</span>
                <span>{restaurant.delivery}</span>
              </div>
            </div>
          </section>

          <section className="section restaurant-menu-section">
            <div className="section-head">
              <div>
                <h2 className="section-title">Menu</h2>
                <span className="eyebrow">{menu.length} dishes · prices shown per dish</span>
              </div>
              <Link to="/restaurants" className="see-all">Browse other restaurants →</Link>
            </div>
            <div className="menu-grid dishes-grid">
              {menu.map((dish) => <DishCard key={dish.id} dish={dish} />)}
            </div>
          </section>
        </>
      ) : restaurantId ? (
        <section className="menu-empty-state">
          <span>🍽️</span>
          <h1>Restaurant not found</h1>
          <Link to="/restaurants" className="btn btn-primary">Browse restaurants</Link>
        </section>
      ) : (
        <>
          <section className="page-hero restaurants-hero">
            <p className="eyebrow">Handpicked partners</p>
            <h1>Top Restaurants Near You</h1>
            <p className="hero-sub">
              Every restaurant on Ember is vetted for live-flame mastery, transparent sourcing, and pristine packaging.
            </p>
          </section>

          <section className="section">
            <div className="restaurants-full-grid">
              {restaurants.map((item) => (
                <Link to={`/restaurants/${item.id}`} className="rest-card" key={item.id}>
                  <div className="img-box img-rel">
                    <img src={item.img} alt={item.name} loading="lazy" />
                    <span className="rest-offer-badge">{item.offer}</span>
                    <span className="rest-time-badge">🕐 {item.time}</span>
                  </div>
                  <div className="rest-body">
                    <div className="rest-top-row">
                      <h3 className="rest-name">{item.name}</h3>
                      <span className="rest-rating-pill">★ {item.rating}</span>
                    </div>
                    <p className="rest-cuisine">{item.cuisine}</p>
                    <div className="rest-meta-row">
                      <span className="rest-distance">📍 {item.distance}</span>
                      <span className="rest-dot">·</span>
                      <span className="rest-cost">{item.cost}</span>
                      <span className="rest-dot">·</span>
                      <span className={`rest-delivery${item.delivery === 'Free Delivery' ? ' free' : ''}`}>
                        {item.delivery}
                      </span>
                    </div>
                    <span className="rest-menu-link">View menu & prices <span aria-hidden="true">→</span></span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </>
      )}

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
