import { useState } from "react"
import { supabase } from "../supabaseClient"

const categories = ["mens", "females", "shorts", "hoodies", "bags", "shirts"]

export default function Admin() {
  const [name, setName] = useState("")
  const [price, setPrice] = useState("")
  const [category, setCategory] = useState(categories[0])
  const [description, setDescription] = useState("")
  const [imageFile, setImageFile] = useState(null)
  const [status, setStatus] = useState("")
  const [loading, setLoading] = useState(false)

  const handleFileChange = (event) => {
    setImageFile(event.target.files?.[0] || null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!name || !price || !description || !imageFile) {
      setStatus("Please complete every field and select an image.")
      return
    }

    setLoading(true)
    setStatus("Uploading image...")

    const filePath = `product-images/${Date.now()}_${imageFile.name}`
    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(filePath, imageFile)

    if (uploadError) {
      setLoading(false)
      setStatus(`Upload failed: ${uploadError.message}`)
      return
    }

    const { data: publicUrlData, error: publicUrlError } = await supabase.storage
      .from("product-images")
      .getPublicUrl(filePath)

    if (publicUrlError) {
      setLoading(false)
      setStatus(`Could not get public URL: ${publicUrlError.message}`)
      return
    }

    const imageUrl = publicUrlData.publicUrl

    setStatus("Saving product...")
    const { error: insertError } = await supabase.from("products").insert([
      {
        name,
        price: parseFloat(price),
        category,
        description,
        image_url: imageUrl,
      },
    ])

    if (insertError) {
      setLoading(false)
      setStatus(`Save failed: ${insertError.message}`)
      return
    }

    setLoading(false)
    setStatus("Product added successfully.")
    setName("")
    setPrice("")
    setCategory(categories[0])
    setDescription("")
    setImageFile(null)
    event.target.reset()
  }

  return (
    <div className="page admin-page">
      <div className="admin-panel">
        <h1>Product Upload</h1>
        <p className="admin-description">
          Use this form to add a new product with image, price, category, and description.
        </p>

        <form className="admin-form" onSubmit={handleSubmit}>
          <label>
            Product name
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Air Jordan 1"
            />
          </label>

          <label>
            Price
            <input
              type="number"
              min="0"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="149.99"
            />
          </label>

          <label>
            Category
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </label>

          <label>
            Description
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add a short product description"
            />
          </label>

          <label>
            Product image
            <input type="file" accept="image/*" onChange={handleFileChange} />
          </label>

          <button className="admin-button" type="submit" disabled={loading}>
            {loading ? "Saving..." : "Upload product"}
          </button>
        </form>

        {status && <p className="admin-status">{status}</p>}
      </div>
    </div>
  )
}
