export default function Contact() {
  return (
    <div className="page">
      <div className="contact-bubble">
        <h1>Contact Us</h1>
        <p className="contact-intro">
          Have questions or want to place an order? Reach out via Instagram or email and we’ll reply fast.
        </p>

        <div className="contact-items">
          <a
            className="contact-item"
            href="https://instagram.com/yourbrand"
            target="_blank"
            rel="noreferrer"
          >
            <span className="contact-icon">📷</span>
            <div>
              <span className="contact-label">Instagram</span>
              <span className="contact-sub">@yourbrand</span>
            </div>
          </a>

          <a className="contact-item" href="mailto:support@yourstore.com">
            <span className="contact-icon">✉️</span>
            <div>
              <span className="contact-label">Gmail</span>
              <span className="contact-sub">support@yourstore.com</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  )
}