import Layout from "../components/Layout"

export default function FAQ() {
  return (
    <Layout>
      <h1 className="title">FAQ</h1>

      <div className="faqCard">
        <h3>Authenticity</h3>
        <p>All items are 100% verified before shipping.</p>
      </div>

      <div className="faqCard">
        <h3>Shipping</h3>
        <p>Orders arrive in 2–5 business days with tracking.</p>
      </div>

      <div className="faqCard">
        <h3>Condition</h3>
        <p>Everything is brand new or deadstock — never used.</p>
      </div>
    </Layout>
  )
}