import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useNavigate } from "react-router-dom"

export default function Checkout({ cart, onPlaceOrder }) {
  const navigate = useNavigate()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [address, setAddress] = useState("")
  const [phone, setPhone] = useState("")
  const [cardName, setCardName] = useState("")
  const [cardNumber, setCardNumber] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvc, setCvc] = useState("")
  const [paymentMethod, setPaymentMethod] = useState("card")
  const [status, setStatus] = useState("")
  const [paypalError, setPaypalError] = useState("")
  const [paypalButtonsRendered, setPaypalButtonsRendered] = useState(false)
  const paypalRef = useRef(null)
  const paypalClientId = import.meta.env.VITE_PAYPAL_CLIENT_ID || "sb"
  const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY
  const stripePriceId = import.meta.env.VITE_STRIPE_PRICE_ID
  const stripePaymentLink = import.meta.env.VITE_STRIPE_PAYMENT_LINK

  const groupedCart = useMemo(() => {
    return cart.reduce((acc, item) => {
      const key = item.id || item.name
      if (!acc[key]) acc[key] = { ...item, quantity: 0 }
      acc[key].quantity += 1
      return acc
    }, {})
  }, [cart])

  const items = Object.values(groupedCart)
  const total = items.reduce((sum, item) => sum + (item.price || 0) * item.quantity, 0)

  const generateTrackingCode = () => `TXR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`

  const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  const validatePhone = (value) => /^\+?[0-9 ()-]{7,20}$/.test(value)
  const validateCardNumber = (value) => {
    const digits = value.replace(/\D/g, "")
    return digits.length >= 13 && digits.length <= 19
  }
  const validateExpiry = (value) => /^(0[1-9]|1[0-2])\/(\d{2})$/.test(value)
  const validateCvc = (value) => /^\d{3,4}$/.test(value)

  const loadPayPalSdk = () => {
    if (window.paypal) return Promise.resolve()
    return new Promise((resolve, reject) => {
      const script = document.createElement("script")
      script.src = `https://www.paypal.com/sdk/js?client-id=${paypalClientId}&currency=USD`
      script.onload = resolve
      script.onerror = reject
      document.body.appendChild(script)
    })
  }

  const renderPayPalButtons = async () => {
    if (!paypalRef.current || paypalButtonsRendered) return
    try {
      await loadPayPalSdk()
      if (!window.paypal) throw new Error("PayPal SDK failed to load.")

      window.paypal.Buttons({
        style: { layout: "vertical", shape: "rect", color: "gold", label: "pay" },
        createOrder: (_, actions) => {
          return actions.order.create({
            purchase_units: [
              {
                amount: {
                  value: total.toFixed(2),
                },
                description: "Austin TX Resell order",
              },
            ],
          })
        },
        onApprove: async (_, actions) => {
          const details = await actions.order.capture()
          await handlePaymentSuccess("PayPal", {
            orderID: details.id,
            payerName: details.payer.name.given_name,
            payerEmail: details.payer.email_address,
            paymentStatus: details.status,
          })
        },
        onError: (err) => {
          console.error(err)
          setPaypalError("PayPal checkout failed. Please try again.")
        },
      }).render(paypalRef.current)

      setPaypalButtonsRendered(true)
    } catch (err) {
      console.error(err)
      setPaypalError("Unable to load PayPal. Please try again later.")
    }
  }

  useEffect(() => {
    if (paymentMethod === "paypal") {
      renderPayPalButtons()
    }
  }, [paymentMethod])

  const handleStripeCheckout = async () => {
    if (items.length === 0) {
      setStatus("Your cart is empty. Add items before checkout.")
      return
    }

    if (!name || !email || !address || !phone) {
      setStatus("Please fill in your shipping details before Stripe checkout.")
      return
    }

    if (stripePaymentLink) {
      window.location.href = stripePaymentLink
      return
    }

    if (!stripePublishableKey || !stripePriceId) {
      setStatus("Stripe is not configured. Set VITE_STRIPE_PAYMENT_LINK or VITE_STRIPE_PUBLISHABLE_KEY and VITE_STRIPE_PRICE_ID.")
      return
    }

    if (!window.Stripe) {
      const script = document.createElement("script")
      script.src = "https://js.stripe.com/v3/"
      script.onload = async () => {
        const stripe = window.Stripe(stripePublishableKey)
        const { error } = await stripe.redirectToCheckout({
          lineItems: [{ price: stripePriceId, quantity: 1 }],
          mode: "payment",
          successUrl: `${window.location.origin}/orders`,
          cancelUrl: `${window.location.origin}/checkout`,
        })
        if (error) setStatus(error.message)
      }
      script.onerror = () => setStatus("Unable to load Stripe. Please try again later.")
      document.body.appendChild(script)
      return
    }

    const stripe = window.Stripe(stripePublishableKey)
    const { error } = await stripe.redirectToCheckout({
      lineItems: [{ price: stripePriceId, quantity: 1 }],
      mode: "payment",
      successUrl: `${window.location.origin}/orders`,
      cancelUrl: `${window.location.origin}/checkout`,
    })
    if (error) setStatus(error.message)
  }

  const handlePaymentSuccess = async (paymentMethodLabel, paymentDetails) => {
    const newOrder = {
      id: `${Date.now()}`,
      status: "Paid",
      trackingCode: generateTrackingCode(),
      createdAt: new Date().toISOString(),
      shipping: { name, email, address, phone },
      payment: {
        method: paymentMethodLabel,
        ...paymentDetails,
      },
      items,
      total,
      history: [
        { label: "Order confirmed", date: new Date().toLocaleString() },
        { label: "Preparing for shipment", date: "Pending" },
        { label: "Shipped", date: "Pending" },
        { label: "Delivered", date: "Pending" },
      ],
    }

    await onPlaceOrder(newOrder)
    navigate("/orders")
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (items.length === 0) {
      setStatus("Your cart is empty. Add items before checkout.")
      return
    }

    if (!name || !email || !address || !phone) {
      setStatus("Please fill in your shipping details.")
      return
    }

    if (!validateEmail(email)) {
      setStatus("Please enter a valid email address.")
      return
    }

    if (!validatePhone(phone)) {
      setStatus("Please enter a valid phone number.")
      return
    }

    if (paymentMethod === "paypal") {
      setStatus("Please complete payment using PayPal below.")
      return
    }

    if (paymentMethod === "stripe") {
      setStatus("Please use the Stripe button below to finish checkout.")
      return
    }

    if (!cardName || !cardNumber || !expiry || !cvc) {
      setStatus("Please fill in your payment details.")
      return
    }

    if (!validateCardNumber(cardNumber)) {
      setStatus("Please enter a valid credit card number.")
      return
    }

    if (!validateExpiry(expiry)) {
      setStatus("Please enter a valid expiry date in MM/YY format.")
      return
    }

    if (!validateCvc(cvc)) {
      setStatus("Please enter a valid CVC code.")
      return
    }

    const rawCardDigits = cardNumber.replace(/\D/g, "")
    const cardLast4 = rawCardDigits.slice(-4)

    await handlePaymentSuccess("Credit Card", {
      cardName,
      cardLast4,
      paymentStatus: "Paid",
    })
  }

  if (items.length === 0) {
    return (
      <div className="page">
        <h1>Checkout</h1>
        <p>Your cart is empty. Add something to checkout.</p>
        <Link to="/shop" className="cta">
          Continue Shopping
        </Link>
      </div>
    )
  }

  return (
    <div className="page checkout-page">
      <div className="checkout-grid">
        <div className="checkout-form-card">
          <h1>Checkout</h1>
          <p>Complete your purchase and track your order after checkout.</p>

          <form className="checkout-form" onSubmit={handleSubmit}>
            <label>
              Full name
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Doe" />
            </label>
            <label>
              Email
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </label>
            <label>
              Shipping address
              <textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="1234 Main St, Austin, TX" />
            </label>
            <label>
              Phone number
              <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(555) 123-4567" />
            </label>

            <div className="payment-section">
              <h3>Payment method</h3>
              <div className="payment-methods">
                {[
                  { id: "card", label: "Credit Card" },
                  { id: "paypal", label: "PayPal" },
                  { id: "stripe", label: "Stripe" },
                ].map((method) => (
                  <button
                    key={method.id}
                    type="button"
                    className={paymentMethod === method.id ? "payment-method active" : "payment-method"}
                    onClick={() => {
                      setPaymentMethod(method.id)
                      setStatus("")
                    }}
                  >
                    {method.label}
                  </button>
                ))}
              </div>

              {paymentMethod === "card" && (
                <>
                  <label>
                    Name on card
                    <input value={cardName} onChange={(e) => setCardName(e.target.value)} placeholder="Jane Doe" />
                  </label>
                  <label>
                    Card number
                    <input
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="1234 5678 9012 3456"
                      inputMode="numeric"
                    />
                  </label>
                  <div className="payment-row">
                    <label>
                      Expiry (MM/YY)
                      <input value={expiry} onChange={(e) => setExpiry(e.target.value)} placeholder="08/28" />
                    </label>
                    <label>
                      CVC
                      <input value={cvc} onChange={(e) => setCvc(e.target.value)} placeholder="123" inputMode="numeric" />
                    </label>
                  </div>
                  <button type="submit" className="cta">
                    Pay ${total} with card
                  </button>
                </>
              )}

              {paymentMethod === "paypal" && (
                <>
                  <div className="paypal-help">
                    <p>Use PayPal to complete your purchase securely.</p>
                  </div>
                  <div ref={paypalRef} className="paypal-button-container" />
                  <button type="button" className="cta" onClick={() => setStatus("Please complete payment using PayPal below.")}> 
                    Refresh PayPal Button
                  </button>
                </>
              )}

              {paymentMethod === "stripe" && (
                <>
                  <div className="paypal-help">
                    <p>Stripe checkout will open in a new tab.</p>
                  </div>
                  <button type="button" className="cta" onClick={handleStripeCheckout}>
                    Pay ${total} with Stripe
                  </button>
                </>
              )}
            </div>
          </form>

          {status && <p className="auth-message">{status}</p>}
        </div>

        <div className="checkout-summary-card">
          <h2>Order Summary</h2>
          <div className="summary-list">
            {items.map((item) => (
              <div key={item.id || item.name} className="summary-item">
                <span>{item.name} x{item.quantity}</span>
                <strong>${item.price * item.quantity}</strong>
              </div>
            ))}
          </div>
          <div className="summary-total">
            <span>Total</span>
            <strong>${total}</strong>
          </div>
        </div>
      </div>
    </div>
  )
}
