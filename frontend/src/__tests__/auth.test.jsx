import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { fakeToken, mockFetch, renderApp, status, loginAs } from './testUtils.jsx'

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = jest.fn()
})

describe('Registration form', () => {
  test('shows validation messages and does not call the backend', async () => {
    const calls = mockFetch({})
    renderApp('/register')
    await userEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(screen.getByText('Full name is required.')).toBeInTheDocument()
    expect(screen.getByText('Email is required.')).toBeInTheDocument()
    expect(screen.getByText('Password must be 8 to 64 characters long.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  test('rejects a weak password and a password mismatch', async () => {
    mockFetch({})
    renderApp('/register')
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'onlyletters')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'different1')
    await userEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(screen.getByText('Password must contain at least one letter and one digit.')).toBeInTheDocument()
    expect(screen.getByText('Password and confirm password do not match.')).toBeInTheDocument()
  })

  test('sends the form to the backend and moves to the login page', async () => {
    const calls = mockFetch({ 'POST /auth/register': { message: 'Account created. Please log in.' } })
    renderApp('/register')
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha Kumar')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd123')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Passw0rd123')
    await userEvent.click(screen.getByRole('button', { name: 'Register' }))

    expect(await screen.findByText('Account created. Please log in.')).toBeInTheDocument()
    const body = JSON.parse(calls[0].options.body)
    expect(body.email).toBe('asha@example.com')
    expect(body.password).toBe('Passw0rd123')
  })

  test('shows the backend message for a duplicate email', async () => {
    mockFetch({ 'POST /auth/register': status(409, { message: 'An account with this email already exists' }) })
    renderApp('/register')
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd123')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Passw0rd123')
    await userEvent.click(screen.getByRole('button', { name: 'Register' }))
    expect(await screen.findByText('An account with this email already exists')).toBeInTheDocument()
  })
})

describe('Login form', () => {
  test('asks for email and password', async () => {
    const calls = mockFetch({})
    renderApp('/login')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(screen.getByText('Please enter your email and password.')).toBeInTheDocument()
    expect(calls).toHaveLength(0)
  })

  test('wrong password shows the server message and keeps the user logged out', async () => {
    mockFetch({ 'POST /auth/login': status(401, { message: 'Invalid email or password' }) })
    renderApp('/login')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'WrongPass1')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))
    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(localStorage.getItem('gradforkAuth')).toBeNull()
  })

  test('successful login stores the token and opens the dashboard', async () => {
    mockFetch({
      'POST /auth/login': { token: fakeToken(), tokenType: 'Bearer', userId: 1, fullName: 'Asha Kumar', email: 'asha@example.com' },
      'GET /students/me': { name: 'Asha Kumar', department: 'CSE', qualification: "Bachelor's Degree", cgpa: 8 },
      'GET /higher-studies': [],
      'GET /government-jobs': [],
      'GET /private-jobs': [],
      'GET /roadmap': [],
      'GET /files/my-resume': null,
    })
    renderApp('/login')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Passw0rd123')
    await userEvent.click(screen.getByRole('button', { name: 'Login' }))

    expect(await screen.findByText('Hello, Asha Kumar')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('gradforkAuth')).token).toBeTruthy()
  })
})

describe('Navigation and protected pages', () => {
  test('a logged-out visitor sees Login/Register and is redirected away from protected pages', async () => {
    mockFetch({})
    renderApp('/profile')
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Register' }).length).toBeGreaterThan(0)
    expect(screen.queryByRole('link', { name: 'Roadmap' })).not.toBeInTheDocument()
  })

  test('a logged-in student sees every menu link and can log out', async () => {
    loginAs()
    mockFetch({
      'GET /students/me': {}, 'GET /higher-studies': [], 'GET /government-jobs': [], 'GET /private-jobs': [],
      'GET /roadmap': [], 'GET /files/my-resume': null,
    })
    renderApp('/dashboard')
    for (const name of ['Dashboard', 'Profile', 'Higher Studies', 'Government Jobs', 'Private Jobs', 'Compare', 'AI Suggestions', 'Roadmap']) {
      expect(screen.getByRole('link', { name })).toBeInTheDocument()
    }
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }))
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
    expect(localStorage.getItem('gradforkAuth')).toBeNull()
  })

  test('an expired token in the browser is ignored', async () => {
    localStorage.setItem('gradforkAuth', JSON.stringify({ token: fakeToken(1), user: { id: 1, fullName: 'Old', email: 'o@example.com' } }))
    mockFetch({})
    renderApp('/dashboard')
    expect(await screen.findByText('Welcome back')).toBeInTheDocument()
  })

  test('when the server answers 401 the student is logged out with a message', async () => {
    loginAs()
    mockFetch({
      'GET /students/me': status(401, { message: 'Please log in to continue.' }),
      'GET /higher-studies': status(401, { message: 'Please log in to continue.' }),
      'GET /government-jobs': [], 'GET /private-jobs': [], 'GET /roadmap': [], 'GET /files/my-resume': null,
    })
    renderApp('/dashboard')
    expect(await screen.findByText('Your session has expired. Please log in again.')).toBeInTheDocument()
    await waitFor(() => expect(localStorage.getItem('gradforkAuth')).toBeNull())
  })

  test('unknown address shows the not found page', async () => {
    mockFetch({})
    renderApp('/nothing-here')
    expect(await screen.findByText('Page not found')).toBeInTheDocument()
  })
})
