import { useAppContext } from '../context/AppContext'
import { ORDER_STAGES, STAGE_ETA } from '../data/dishes'

// Reusable live order tracker — used on Home and Profile
// Pass compact=true for the small inline version on Profile orders list
export default function OrderTracker({ order, compact = false }) {
  const { setActiveOrder } = useAppContext()

  if (!order) return null

  const stage = order.stage || 'placed'
  const stageIndex = ORDER_STAGES.findIndex(s => s.key === stage)
  const progressPct = (stageIndex / (ORDER_STAGES.length - 1)) * 100
  const eta = STAGE_ETA[stage]
  const isDelivered = stage === 'delivered'

  if (compact) {
    // Slim version for the Profile orders list
    return (
      <div className="tracker-compact">
        <div className="tracker-compact-stages">
          {ORDER_STAGES.map((s, i) => (
            <div key={s.key} className={`tc-stage${i <= stageIndex ? ' done' : ''}${i === stageIndex ? ' current' : ''}`}>
              <div className="tc-dot">{i <= stageIndex ? (i === stageIndex && !isDelivered ? s.icon : '✓') : '○'}</div>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
        {!isDelivered && (
          <span className="tracker-eta-pill">🕐 ETA ~{eta} min</span>
        )}
      </div>
    )
  }

  // Full tracker for Home page
  return (
    <div className="live-tracker-wrap">
      <div className="live-tracker-card">
        {/* Header row */}
        <div className="tracker-header">
          <div className="tracker-header-left">
            <span className="tracker-fire">🔥</span>
            <div>
              <div className="tracker-live-label">LIVE ORDER STATUS</div>
              <h3 className="tracker-title">
                {stage === 'placed'    && 'Order confirmed — kitchen notified'}
                {stage === 'preparing' && 'Cooking over live wood fire 🔥'}
                {stage === 'ontheway'  && 'Your order is on the way! 🛵'}
                {stage === 'delivered' && 'Delivered — Enjoy your meal! 🏡'}
              </h3>
            </div>
          </div>
          <div className="tracker-header-right">
            {!isDelivered && (
              <div className="tracker-eta-badge">
                <span className="eta-dot" />
                ETA ~{eta} min
              </div>
            )}
            <button
              className="tracker-dismiss"
              onClick={() => setActiveOrder(null)}
              title="Dismiss tracker"
            >✕</button>
          </div>
        </div>

        {/* Progress bar + stage dots */}
        <div className="tracker-progress-wrap">
          <div className="tracker-track-bg">
            <div className="tracker-track-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="tracker-stages">
            {ORDER_STAGES.map((s, i) => {
              const done    = i < stageIndex
              const current = i === stageIndex
              return (
                <div key={s.key} className={`tracker-stage${done ? ' done' : ''}${current ? ' current' : ''}`}>
                  <div className="tracker-stage-dot">
                    {done ? '✓' : current ? s.icon : <span style={{ opacity: 0.3, fontSize: 10 }}>●</span>}
                  </div>
                  <span className="tracker-stage-label">{s.label}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Order details + rider */}
        <div className="tracker-footer">
          <div className="tracker-order-info">
            <span className="tracker-order-id">{order.id}</span>
            <span className="tracker-order-items">
              {order.items?.slice(0, 2).map(i => i.name).join(', ')}
              {order.items?.length > 2 ? ` +${order.items.length - 2} more` : ''}
            </span>
            <span className="tracker-order-total">₹{order.total}</span>
          </div>
          {order.rider && (
            <div className="tracker-rider">
              <div className="tracker-rider-avatar">
                {order.rider.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="tracker-rider-name">{order.rider} <span style={{ color: '#D9662C', fontSize: 11 }}>⭐ 4.9</span></div>
                <div className="tracker-rider-vehicle">{order.vehicle}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
