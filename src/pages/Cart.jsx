import { Link } from "react-router-dom"

export default function Cart({ cart }) {
  const groupedCart = cart.reduce((acc, item) => {
    const key = item.id || item.name
    if (!acc[key]) {
      acc[key] = { ...item, quantity: 0 }
    }
    acc[key].quantity += 1
    return acc
  }, {})

  const items = Object.values(groupedCart)
  const total = items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)

  return (
    <div className="page">
      <h1>Your Cart</h1>

      {items.length === 0 ? (
        <p>Cart is empty</p>
      ) : (
        <>
          {items.map((item) => (
            <div key={item.id || item.name} className="cart-item">
              <div className="cart-item-details">
                <span>{item.name}</span>
                <span>{item.quantity} x ${item.price}</span>
              </div>
              <p className="cart-item-total">${item.price * item.quantity}</p>
            </div>
          ))}

          <div className="cart-total">
            <strong>Total:</strong> ${total}
          </div>

          <Link to="/checkout" className="cta checkout-button">
            Proceed to Checkout
          </Link>
        </>
      )}
    </div>
  )
}