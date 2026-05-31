import { useEffect, useState } from "react"
import { Routes, Route, Link } from "react-router-dom"
import { supabase } from "./supabaseClient"
import Home from "./pages/Home"
import Shop from "./pages/Shop"
import FAQ from "./pages/FAQ"
import Contact from "./pages/Contact"
import Cart from "./pages/Cart"
import Checkout from "./pages/Checkout"
import Orders from "./pages/Orders"
import Product from "./pages/Product"
import Admin from "./pages/Admin"
import Login from "./pages/Login"

const LOCAL_CART_KEY = "austintxresell_cart"
const LOCAL_LIKES_KEY = "austintxresell_likes"
const LOCAL_ORDERS_KEY = "austintxresell_orders"

export default function App() {
  const [cart, setCart] = useState([])
  const [likedItems, setLikedItems] = useState([])
  const [orders, setOrders] = useState([])
  const [user, setUser] = useState(null)

  useEffect(() => {
    const initializeAuth = async () => {
      const { data } = await supabase.auth.getSession()
      syncSession(data.session)
    }

    initializeAuth()

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      syncSession(session)
    })

    return () => authListener.subscription?.unsubscribe?.()
  }, [])

  const syncSession = async (session) => {
    const currentUser = session?.user || null
    setUser(currentUser)

    if (currentUser) {
      const metadata = currentUser.user_metadata || {}
      const storedCart = metadata.cart ?? JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || "[]")
      const storedLikes = metadata.likes ?? JSON.parse(localStorage.getItem(LOCAL_LIKES_KEY) || "[]")
      const storedOrders = metadata.orders ?? JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || "[]")

      setCart(storedCart)
      setLikedItems(storedLikes)
      setOrders(storedOrders)

      if (metadata.cart == null || metadata.likes == null || metadata.orders == null) {
        await saveUserMetadata(storedCart, storedLikes, storedOrders, currentUser)
      }
    } else {
      const localCart = JSON.parse(localStorage.getItem(LOCAL_CART_KEY) || "[]")
      const localLikes = JSON.parse(localStorage.getItem(LOCAL_LIKES_KEY) || "[]")
      const localOrders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || "[]")
      setCart(localCart)
      setLikedItems(localLikes)
      setOrders(localOrders)
    }
  }

  const saveLocalState = (nextCart, nextLikes, nextOrders) => {
    localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(nextCart))
    localStorage.setItem(LOCAL_LIKES_KEY, JSON.stringify(nextLikes))
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(nextOrders))
  }

  const saveUserMetadata = async (nextCart, nextLikes, nextOrders, currentUser = user) => {
    if (!currentUser) return
    const { error } = await supabase.auth.updateUser({ data: { cart: nextCart, likes: nextLikes, orders: nextOrders } })
    if (error) {
      console.error("Error saving user metadata:", error.message)
    }
  }

  const addToCart = (product) => {
    const nextCart = [...cart, product]
    setCart(nextCart)
    saveLocalState(nextCart, likedItems, orders)
    saveUserMetadata(nextCart, likedItems, orders)
  }

  const toggleLike = (productId) => {
    const nextLikes = likedItems.includes(productId)
      ? likedItems.filter((id) => id !== productId)
      : [...likedItems, productId]

    setLikedItems(nextLikes)
    saveLocalState(cart, nextLikes, orders)
    saveUserMetadata(cart, nextLikes, orders)
  }

  const placeOrder = async (orderData) => {
    const nextOrders = [orderData, ...orders]
    setOrders(nextOrders)
    setCart([])
    saveLocalState([], likedItems, nextOrders)
    saveUserMetadata([], likedItems, nextOrders)
  }

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      console.error("Logout error:", error.message)
    }

    setUser(null)
    const localCart = JSON.parse(localStorage.getItem("austintxresell_cart") || "[]")
    const localLikes = JSON.parse(localStorage.getItem("austintxresell_likes") || "[]")
    const localOrders = JSON.parse(localStorage.getItem("austintxresell_orders") || "[]")
    setCart(localCart)
    setLikedItems(localLikes)
    setOrders(localOrders)
  }

  return (
    <div>
      {/* NAVBAR */}
      <nav className="nav">
        <div className="logo">Austintxresell</div>

        <div className="links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/contact">Contact</Link>
          {user ? (
            <>
              <span className="user-badge">{user.email}</span>
              <button className="logout-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <Link to="/login">Login</Link>
          )}
          <Link
            to="/orders"
            className={orders.length > 0 ? "cart-link cart-active" : "cart-link"}
            aria-label={`View orders with ${orders.length} previous purchases`}
          >
            <span className="cart-emoji">📦</span>
            {orders.length > 0 && <span className="cart-count">{orders.length}</span>}
          </Link>
          <Link
            to="/cart"
            className={cart.length > 0 ? "cart-link cart-active" : "cart-link"}
            aria-label={`View cart with ${cart.length} items`}
          >
            <span className="cart-emoji">🛒</span>
            {cart.length > 0 && <span className="cart-count">{cart.length}</span>}
          </Link>
        </div>
      </nav>

      {/* ROUTES */}
      <Routes>
        <Route path="/" element={<Home onAddToCart={addToCart} likedItems={likedItems} onToggleLike={toggleLike} />} />
        <Route
          path="/shop"
          element={
            <Shop
              cart={cart}
              setCart={setCart}
              likedItems={likedItems}
              onToggleLike={toggleLike}
              onAddToCart={addToCart}
            />
          }
        />
        <Route path="/product/:id" element={<Product />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/faq" element={<FAQ />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/cart" element={<Cart cart={cart} />} />
        <Route path="/checkout" element={<Checkout cart={cart} onPlaceOrder={placeOrder} />} />
        <Route path="/orders" element={<Orders orders={orders} />} />
        <Route path="/login" element={<Login user={user} />} />
      </Routes>
    </div>
  )
}