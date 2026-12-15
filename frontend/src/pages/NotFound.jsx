import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <div className="container-xl py-5 text-center">
      <h1 className="h2">Page not found</h1>
      <p className="text-secondary">The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary">Back to the home page</Link>
    </div>
  )
}

export default NotFound
