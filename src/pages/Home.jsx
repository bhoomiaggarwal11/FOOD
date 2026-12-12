import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppContext } from '../context/AppContext'
import DishCard from '../components/DishCard'
import OrderTracker from '../components/OrderTracker'
import { categories, mostOrdered, restaurants, reviews } from '../data/dishes'

export default function Home() {
  const { activeOrder, setCartOpen, cartCount, grandTotal } = useAppContext()

  useEffect(() => {
    document.title = 'EMBER — Crafted for your cravings'
  }, [])

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="hero">
        <div className="hero-img-wrap">
          <img
            src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=900&q=85&auto=format&fit=crop"
            alt="Signature Burger"
          />
          <div className="badges">
            <span className="badge">⭐ 4.9 rated</span>
            <span className="badge">🕐 20–40 min delivery</span>
            <span className="badge">🔥 50,000+ orders today</span>
          </div>
        </div>
        <div className="hero-content">
          <p className="eyebrow">Order from 500+ restaurants</p>
          <h1>
            <span>Craving something</span>
            <span>delicious?</span>
          </h1>
          <p className="hero-sub">
            Biryani, Burgers, Pizza, Chinese — order anything you want, delivered hot and fresh to your door in 25 mins.
          </p>
          <div className="btn-row">
            <Link to="/explore" className="btn btn-primary">Order now</Link>
            <Link to="/restaurants" className="btn btn-ghost">Browse restaurants</Link>
          </div>
        </div>
      </section>

      {/* ── Live Order Tracker — only shows after a real checkout ── */}
      {activeOrder && <OrderTracker order={activeOrder} />}

      {/* ── Category Strip — images from array ──────────────────────── */}
      <section className="section" id="explore">
        <div className="section-head">
          <p className="eyebrow">What are you craving?</p>
          <Link to="/explore" className="see-all">View all menu →</Link>
        </div>
        <div className="cat-strip">
          {/* Images come from categories array — no hardcoded img tags */}
          {categories.map((cat, i) => (
            <Link
              to={`/explore?cat=${cat.id}`}
              className={`cat-card ${i === 0 ? 'wide' : i === 2 ? 'tall' : i === 5 ? 'narrow' : i === 9 ? 'narrow' : ''}`}
              key={cat.id}
            >
              <div className="img-box">
                <img src={cat.img} alt={cat.name} loading="lazy" />
              </div>
              <span className="cat-name">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Most Ordered — from array ────────────────────────────────── */}
      <section className="section" id="most-ordered">
        <div className="section-head">
          <div>
            <h2 className="section-title">Most ordered</h2>
            <span className="eyebrow">Crowd favorites this week</span>
          </div>
          <Link to="/explore" className="see-all">View all dishes →</Link>
        </div>
        <div className="dishes-grid">
          {mostOrdered.map((dish) => (
            <DishCard key={dish.id} dish={dish} />
          ))}
        </div>
      </section>

      {/* ── Restaurants — from array ─────────────────────────────────── */}
      <section className="section" id="restaurants">
        <div className="section-head">
          <div>
            <h2 className="section-title">Top restaurants near you</h2>
            <span className="eyebrow">Handpicked partners &amp; live flame kitchens</span>
          </div>
          <Link to="/restaurants" className="see-all">All restaurants →</Link>
        </div>
        <div className="rest-grid">
          {restaurants.map((r) => (
            <Link to={`/restaurants/${r.id}`} className="rest-card" key={r.id}>
              <div className="img-box img-rel">
                <img src={r.img} alt={r.name} loading="lazy" />
                <span className="rest-offer-badge">{r.offer}</span>
                <span className="rest-time-badge">🕐 {r.time}</span>
              </div>
              <div className="rest-body">
                <div className="rest-top-row">
                  <h3 className="rest-name">{r.name}</h3>
                  <span className="rest-rating-pill">★ {r.rating}</span>
                </div>
                <p className="rest-cuisine">{r.cuisine}</p>
                <div className="rest-meta-row">
                  <span className="rest-distance">📍 {r.distance}</span>
                  <span className="rest-dot">·</span>
                  <span className="rest-cost">{r.cost}</span>
                  <span className="rest-dot">·</span>
                  <span className={`rest-delivery ${r.delivery === 'Free Delivery' ? 'free' : ''}`}>{r.delivery}</span>
                </div>
                <span className="rest-menu-link">View menu & prices <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Offer Banner ─────────────────────────────────────────────── */}
      <section className="offer" id="offer">
        <div className="offer-bg">
          <img src="https://images.unsplash.com/photo-1544025162-d76694265947?w=1600&q=80&auto=format&fit=crop" alt="Flame grilled food" loading="lazy" />
        </div>
        <div className="offer-content">
          <p className="eyebrow">Limited time deal</p>
          <div className="offer-num">40%</div>
          <h2 className="offer-title">Off your first order.</h2>
          <p className="offer-sub">Use code <strong>EMBER40</strong> at checkout. Valid this weekend only.</p>
          <Link to="/offers" className="btn btn-primary">Claim offer →</Link>
        </div>
      </section>

      {/* ── Reviews — from array ─────────────────────────────────────── */}
      <section className="section section-dark">
        <div className="section-head">
          <h2 className="section-title">Loved by 50,000+ Foodies</h2>
          <span className="eyebrow">Real reviews</span>
        </div>
        <div className="reviews-grid">
          {reviews.map((r) => (
            <div className="review-card" key={r.id}>
              <div className="review-stars">★★★★★</div>
              <p className="review-text">{r.text}</p>
              <div className="reviewer">
                <div className="reviewer-avatar" style={{ background: r.color }}>{r.initials}</div>
                <div>
                  <h4>{r.name}</h4>
                  <span>{r.role} · Ordered {r.ordered}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Why Ember ─────────────────────────────────────────────────── */}
      <section className="why">
        <h2 className="section-title">Why Ember</h2>
        <div className="why-grid">
          {[
            { num: '01', title: 'Fire is the ingredient.', body: "Every dish on Ember is cooked over live flame, wood fire, or glowing coal. The heat isn't incidental — it's the method, and the flavour is proof." },
            { num: '02', title: 'Sourced with intention.', body: "We partner only with kitchens that name their suppliers. Grass-fed, line-caught, small-batch — the provenance is on the label because it matters." },
            { num: '03', title: 'Delivered at its best.',  body: "Packaging engineered to hold heat and texture. If it's meant to arrive hot and crisp, it does. We tested every container before we shipped a single order." },
            { num: '04', title: 'No compromise, no filler.', body: "No promoted listings. No paid placement. Every restaurant here earned its position by the quality of what comes out of the kitchen." },
          ].map((w) => (
            <div className="why-item" key={w.num}>
              <span className="why-num">{w.num}</span>
              <div>
                <h3 className="why-title">{w.title}</h3>
                <p className="why-body">{w.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer>        <div className="footer-top">
          <div>
            <div className="footer-wordmark"><span className="ember-dot"></span> EMBER</div>
            <p className="footer-tagline">Fire-crafted delivery, since 2023.</p>
          </div>
          <div className="footer-nav">
            <div>
              <p className="col-head">Discover</p>
              <ul>
                <li><Link to="/restaurants">Restaurants</Link></li>
                <li><Link to="/explore">Signature dishes</Link></li>
                <li><Link to="/offers">Offers &amp; Deals</Link></li>
              </ul>
            </div>
            <div>
              <p className="col-head">Company</p>
              <ul><li><a href="#">About us</a></li><li><a href="#">Careers</a></li><li><a href="#">Blog</a></li></ul>
            </div>
            <div>
              <p className="col-head">Support</p>
              <ul><li><a href="#">Help centre</a></li><li><a href="#">Track order</a></li><li><a href="#">Contact</a></li></ul>
            </div>
            <div>
              <p className="col-head">Partners</p>
              <ul><li><a href="#">List your restaurant</a></li><li><a href="#">Become a rider</a></li></ul>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>© 2026 Ember Technologies Inc. All rights reserved.</p>
          <div className="legal-links"><a href="#">Privacy</a><a href="#">Terms</a><a href="#">Cookies</a></div>
        </div>
      </footer>
    </>
  )
}
