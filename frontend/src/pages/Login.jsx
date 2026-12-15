import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Login() {
  const { isAuthenticated, login, notice, clearNotice } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const from = (location.state && location.state.from) || '/dashboard'
  const justRegistered = location.state && location.state.registered

  if (isAuthenticated && !saving) {
    return <Navigate to={from} replace />
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (saving) {
      return
    }
    if (email.trim() === '' || password === '') {
      setError('Please enter your email and password.')
      return
    }
    setError('')
    clearNotice()
    setSaving(true)
    login(email.trim(), password)
      .then(() => {
        navigate(from, { replace: true })
      })
      .catch((err) => {
        setError(err.message)
        setSaving(false)
      })
  }

  return (
    <div className="container-xl py-5">
      <div className="card gf-card gf-auth-card">
        <div className="card-body p-4">
          <h1 className="h3 mb-1">Welcome back</h1>
          <p className="text-secondary">Login to continue with your career plan.</p>

          {justRegistered && (
            <div className="alert alert-success" role="status">Account created. Please log in.</div>
          )}
          {notice && <div className="alert alert-warning" role="status">{notice}</div>}
          {error && <div className="alert alert-danger" role="alert">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label className="form-label" htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                autoFocus
              />
            </div>
            <div className="mb-3">
              <label className="form-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn btn-primary w-100" disabled={saving}>
              {saving ? 'Logging in...' : 'Login'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0 small">
            New to GradFork? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login
