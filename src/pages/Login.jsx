import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabaseClient"

export default function Login({ user }) {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const signIn = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage("")

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    setLoading(false)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage("Logged in successfully")
      navigate("/")
    }
  }

  const signUp = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage("")

    const { error } = await supabase.auth.signUp({
      email,
      password,
    })

    setLoading(false)
    if (error) {
      setMessage(error.message)
    } else {
      setMessage("Check your email for confirmation link.")
    }
  }

  return (
    <div className="page login-page">
      <div className="auth-card">
        <h1>{user ? "Account" : "Login / Sign Up"}</h1>

        {user ? (
          <div className="account-info">
            <p>Signed in as {user.email}</p>
            <p>Your cart and likes are saved to your account automatically.</p>
          </div>
        ) : (
          <form className="auth-form">
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter a secure password"
              />
            </label>

            <div className="auth-actions">
              <button type="submit" className="cta" onClick={signIn} disabled={loading}>
                {loading ? "Logging in..." : "Login"}
              </button>
              <button type="button" className="cta secondary" onClick={signUp} disabled={loading}>
                {loading ? "Working..." : "Sign Up"}
              </button>
            </div>
          </form>
        )}

        {message && <p className="auth-message">{message}</p>}
      </div>
    </div>
  )
}
