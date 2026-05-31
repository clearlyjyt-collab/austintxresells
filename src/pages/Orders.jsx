import { Link } from "react-router-dom"

export default function Orders({ orders }) {
  return (
    <div className="page orders-page">
      <h1>Your Orders</h1>

      {orders.length === 0 ? (
        <div>
          <p>You don't have any orders yet.</p>
          <Link to="/shop" className="cta">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-header">
                <div>
                  <h2>Order #{order.id}</h2>
                  <p>Placed: {new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <span className="order-status">{order.status}</span>
              </div>

              <div className="order-meta">
                <p>
                  Tracking: <strong>{order.trackingCode}</strong>
                </p>
                <p>Total: <strong>${order.total}</strong></p>
              </div>

              <div className="order-items">
                {order.items.map((item) => (
                  <div key={item.id || item.name} className="order-item">
                    <span>{item.name} x{item.quantity}</span>
                    <strong>${item.price * item.quantity}</strong>
                  </div>
                ))}
              </div>

              <div className="order-history">
                <h3>Tracking updates</h3>
                {order.history.map((event, index) => (
                  <div key={index} className="order-history-item">
                    <span>{event.label}</span>
                    <small>{event.date}</small>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
