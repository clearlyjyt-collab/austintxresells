import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { supabase } from "../supabaseClient"

const categories = ["all", "mens", "females", "shorts", "hoodies", "bags", "shirts", "uncategorized"]

export default function Shop({ cart, setCart, likedItems, onToggleLike, onAddToCart }) {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCategory, setSelectedCategory] = useState("all")

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    const { data, error } = await supabase.from("products").select("*")
    if (error) {
      console.error("Error loading products:", error)
    } else {
      setProducts(data || [])
    }
    setLoading(false)
  }

  const normalizedCategory = (product) =>
    product.category?.toString().toLowerCase() || "uncategorized"

  const productsByCategory = categories.reduce((acc, category) => {
    acc[category] =
      category === "all"
        ? products
        : products.filter((product) => normalizedCategory(product) === category)
    return acc
  }, {})

  const renderProductCard = (product) => {
    const liked = likedItems.includes(product.id)

    return (
      <div key={product.id} className="card product-card">
        <div className="bubble product-card-top">
          <div className="card-image-wrap">
            <Link to={`/product/${product.id}`}>
              {product.image_url && <img src={product.image_url} alt={product.name} />}
            </Link>
            <button
              className={`like-button ${liked ? "liked" : ""}`}
              onClick={() => onToggleLike(product.id)}
              aria-label={liked ? "Remove from liked items" : "Add to liked items"}
            >
              ♥
            </button>
          </div>
          <div className="product-card-info">
            <Link to={`/product/${product.id}`}>
              <h2>{product.name}</h2>
            </Link>
            <p className="price">${product.price}</p>
            <button onClick={() => onAddToCart(product)} className="cta small">
              Add to Cart
            </button>
          </div>
        </div>
        <div className="bubble description-bubble">
          <p>{product.description || "No description available."}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page">
      <h1>Shop</h1>

      <div className="category-nav">
        {categories.map((category) => (
          <button
            key={category}
            className={selectedCategory === category ? "category-button active" : "category-button"}
            onClick={() => setSelectedCategory(category)}
          >
            {category === "all" ? "All" : category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products available.</p>
      ) : selectedCategory === "all" ? (
        categories
          .filter((category) => category !== "all")
          .map((category) => (
            <section key={category} className="category-section">
              <h2 className="section-title">
                {category === "uncategorized"
                  ? "Uncategorized"
                  : category.charAt(0).toUpperCase() + category.slice(1)}
              </h2>
              {productsByCategory[category].length === 0 ? (
                <p>No items in this category.</p>
              ) : (
                <div className="grid">
                  {productsByCategory[category].map(renderProductCard)}
                </div>
              )}
            </section>
          ))
      ) : productsByCategory[selectedCategory].length === 0 ? (
        <p>No items in this category.</p>
      ) : (
        <section className="category-section">
          <h2 className="section-title">
            {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)}
          </h2>
          <div className="grid">
            {productsByCategory[selectedCategory].map(renderProductCard)}
          </div>
        </section>
      )}
    </div>
  )
}
