import { useAppContext } from '../context/AppContext'
import { categories } from '../data/dishes'

// Image comes from dish object — dishes array defined in data/dishes.js
export default function DishCard({ dish }) {
  const { cart, addToCart, changeQty } = useAppContext()
  const inCart = cart.find((i) => i.id === dish.id)
  const categoryImage = categories.find((category) => category.id === dish.category)?.img

  return (
    <div className={`dish-card ${dish.veg ? 'veg-card' : 'nonveg-card'}`}>
      {/* Image rendered from array data — no hardcoded img src here */}
      <div className="img-box img-rel">
        <img
          src={dish.img || categoryImage}
          alt={dish.name}
          loading="lazy"
          onError={(event) => {
            const image = event.currentTarget
            if (!image.dataset.fallbackUsed && categoryImage && image.src !== categoryImage) {
              image.dataset.fallbackUsed = 'true'
              image.src = categoryImage
            } else {
              image.style.visibility = 'hidden'
            }
          }}
        />
        {dish.tag && <span className="dish-tag">{dish.tag}</span>}
        <span className={`dish-badge ${dish.veg ? 'veg-badge' : 'nonveg-badge'}`}>
          {dish.veg ? 'Pure Veg' : 'Non-Veg'}
        </span>
      </div>
      <div className="dish-body">
        <h3 className="dish-name">
          <span className={`dish-dot ${dish.veg ? 'veg' : 'nonveg'}`}></span>
          {dish.name}
        </h3>
        <p className="dish-desc">{dish.desc}</p>
        <div className="meta-row">
          <span className="price">₹{dish.price}</span>
          <span className="divider"></span>
          <span className="rating">⭐ {dish.rating}</span>
          <span className="divider"></span>
          <span className="orders">{dish.orders} orders</span>

          {/* Stepper (shown when item is in cart) or Add button */}
          {inCart ? (
            <div className="dish-stepper" style={{ marginLeft: 'auto' }}>
              <button onClick={() => changeQty(dish.id, -1)} aria-label="Decrease">−</button>
              <span className="stepper-qty">{inCart.qty}</span>
              <button onClick={() => changeQty(dish.id, 1)} aria-label="Increase">+</button>
            </div>
          ) : (
            <button
              className="add-btn"
              aria-label="Add to cart"
              title="Add to cart"
              onClick={() => addToCart(dish.name, dish.price, dish.img)}
            >
              +
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
