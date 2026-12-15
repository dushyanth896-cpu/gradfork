import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/profile', label: 'Profile' },
  { to: '/higher-studies', label: 'Higher Studies' },
  { to: '/government-jobs', label: 'Government Jobs' },
  { to: '/private-jobs', label: 'Private Jobs' },
  { to: '/comparison', label: 'Compare' },
  { to: '/ai-suggestions', label: 'AI Suggestions' },
  { to: '/roadmap', label: 'Roadmap' },
]

// Bootstrap navbar. The mobile menu is opened with React state (no Bootstrap JavaScript needed).
function AppNavbar() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  function close() {
    setOpen(false)
  }

  function handleLogout() {
    close()
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar navbar-expand-xl navbar-dark gf-navbar sticky-top">
      <div className="container-xl">
        <Link className="navbar-brand gf-brand" to={isAuthenticated ? '/dashboard' : '/'} onClick={close}>
          Grad<span>Fork</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={'collapse navbar-collapse' + (open ? ' show' : '')}>
          {isAuthenticated ? (
            <>
              <ul className="navbar-nav me-auto">
                {LINKS.map((link) => (
                  <li className="nav-item" key={link.to}>
                    <NavLink className="nav-link" to={link.to} onClick={close}>
                      {link.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
              <div className="d-flex align-items-center gap-2 mt-2 mt-xl-0">
                <span className="text-white-50 small">{user.fullName}</span>
                <button type="button" className="btn btn-outline-light btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </div>
            </>
          ) : (
            <div className="ms-auto d-flex gap-2 mt-2 mt-xl-0">
              <Link className="btn btn-outline-light btn-sm" to="/login" onClick={close}>
                Login
              </Link>
              <Link className="btn btn-warning btn-sm" to="/register" onClick={close}>
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}

export default AppNavbar
