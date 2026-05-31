import React, { useEffect, useState } from "react"
import { useParams } from "react-router-dom"
import { supabase } from "../supabaseClient"

export default function Product() {
  const { id } = useParams()
  const [product, setProduct] = useState(null)

  useEffect(() => {
    fetchProduct()
  }, [])

  const fetchProduct = async () => {
    let { data, error } = await supabase.from("products").select("*").eq("id", id).single()
    if (error) console.log(error)
    else setProduct(data)
  }

  return (
    <div className="page product-page">
      {!product ? (
        <div className="product-detail-bubble">
          <p>Loading product...</p>
        </div>
      ) : (
        <div className="product-detail-bubble">
          <div className="product-detail-inner">
            <div className="product-detail-image">
              {product.image_url && <img src={product.image_url} alt={product.name} />}
            </div>
            <div className="product-detail-meta">
              <h1>{product.name}</h1>
              <p className="product-detail-price">${product.price}</p>
              <div className="product-detail-description">
                <p>{product.description || "No description available."}</p>
              </div>
              <button className="cta">Add to Cart</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
