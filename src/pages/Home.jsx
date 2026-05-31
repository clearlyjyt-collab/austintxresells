import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../supabaseClient"

export default function Home({ onAddToCart, likedItems, onToggleLike }) {
  const [hotItems, setHotItems] = useState([])
  const [loadingHot, setLoadingHot] = useState(true)

  useEffect(() => {
    const fetchHotItems = async () => {
      const { data, error } = await supabase.from("products").select("*")
      if (error) {
        console.error("Error loading hot items:", error)
      } else {
        const items = data || []
        const shuffled = [...items].sort(() => 0.5 - Math.random()).slice(0, 4)
        setHotItems(shuffled)
      }
      setLoadingHot(false)
    }

    fetchHotItems()
  }, [])

  return (
    <>
      <div className="hero">
        <h1>AUSTIN TX RESELL</h1>

      <p className="sub">
        Premium streetwear • sneakers • watches • bags
      </p>

      <div className="trust">
        <p>✔ All items new or deadstock</p>
        <p>✔ Authenticated before shipping</p>
        <p>✔ Fast insured delivery</p>
      </div>

      <Link to="/shop" className="cta-link">
        <button className="cta">Shop Now</button>
      </Link>
    </div>

      <section className="hot-section page">
        <div className="hot-header">
          <div>
            <h2 className="section-title">Hot Picks</h2>
            <p>Freshly selected favorites and trending streetwear.</p>
          </div>
          <Link to="/shop" className="hot-view-all">
            Browse all products
          </Link>
        </div>

        {loadingHot ? (
          <p>Loading hot picks...</p>
        ) : hotItems.length === 0 ? (
          <p>No hot items available yet.</p>
        ) : (
          <div className="grid">
            {hotItems.map((product) => (
              <div key={product.id} className="card">
                <div className="card-image-wrap">
                  <Link to={`/product/${product.id}`}>
                    {product.image_url && <img src={product.image_url} alt={product.name} />}
                  </Link>
                  <button
                    className={`like-button ${likedItems.includes(product.id) ? "liked" : ""}`}
                    onClick={() => onToggleLike(product.id)}
                    aria-label={likedItems.includes(product.id) ? "Remove from liked items" : "Add to liked items"}
                  >
                    ♥
                  </button>
                </div>
                <div className="card-content">
                  <Link to={`/product/${product.id}`}>
                    <h3>{product.name}</h3>
                  </Link>
                  <p>${product.price}</p>
                  <button className="cta small" onClick={() => onAddToCart(product)}>
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </>
  )
}