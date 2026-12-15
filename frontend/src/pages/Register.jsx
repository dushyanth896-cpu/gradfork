import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerUser } from '../services/authService.js'

const emptyForm = { fullName: '', email: '', password: '', confirmPassword: '' }

// The same rules as the backend (RegisterRequest). The server checks them again.
export function validateRegistration(form) {
  const errors = {}
  if (form.fullName.trim() === '') {
    errors.fullName = 'Full name is required.'
  }
  if (form.email.trim() === '') {
    errors.email = 'Email is required.'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (form.password.length < 8 || form.password.length > 64) {
    errors.password = 'Password must be 8 to 64 characters long.'
  } else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password)) {
    errors.password = 'Password must contain at least one letter and one digit.'
  }
  if (form.confirmPassword === '') {
    errors.confirmPassword = 'Please confirm the password.'
  } else if (form.confirmPassword !== form.password) {
    errors.confirmPassword = 'Password and confirm password do not match.'
  }
  return errors
}

function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [saving, setSaving] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (saving) {
      return
    }
    setServerError('')
    const found = validateRegistration(form)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      return
    }
    setSaving(true)
    registerUser({ ...form, fullName: form.fullName.trim(), email: form.email.trim() })
      .then(() => {
        navigate('/login', { state: { registered: true } })
      })
      .catch((err) => {
        setServerError(err.message)
        setSaving(false)
      })
  }

  function field(name, label, type, hint) {
    return (
      <div className="mb-3">
        <label className="form-label" htmlFor={name}>{label}</label>
        <input
          id={name}
          name={name}
          type={type}
          className={'form-control' + (errors[name] ? ' is-invalid' : '')}
          value={form[name]}
          onChange={handleChange}
          autoFocus={name === 'fullName'}
          autoComplete={type === 'password' ? 'new-password' : name === 'email' ? 'email' : 'name'}
        />
        {errors[name] ? <div className="invalid-feedback">{errors[name]}</div> : hint && <div className="form-text">{hint}</div>}
      </div>
    )
  }

  return (
    <div className="container-xl py-5">
      <div className="card gf-card gf-auth-card">
        <div className="card-body p-4">
          <h1 className="h3 mb-1">Create your account</h1>
          <p className="text-secondary">It takes a minute. You can complete your profile afterwards.</p>

          {serverError && <div className="alert alert-danger" role="alert">{serverError}</div>}

          <form onSubmit={handleSubmit} noValidate>
            {field('fullName', 'Full name', 'text')}
            {field('email', 'Email', 'email')}
            {field('password', 'Password', 'password', 'At least 8 characters, with a letter and a digit.')}
            {field('confirmPassword', 'Confirm password', 'password')}
            <button type="submit" className="btn btn-primary w-100" disabled={saving}>
              {saving ? 'Creating account...' : 'Register'}
            </button>
          </form>

          <p className="text-center mt-3 mb-0 small">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register
