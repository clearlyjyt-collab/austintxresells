export default function Layout({ children }) {
  return (
    <div className="layout">
      <div className="content">
        {children}
      </div>
    </div>
  )
}