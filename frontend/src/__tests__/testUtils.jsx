import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '../App.jsx'
import { AuthProvider } from '../context/AuthContext.jsx'

import { fakeToken } from './fakeToken.js'
export { fakeToken }

export function loginAs(user) {
  localStorage.setItem(
    'gradforkAuth',
    JSON.stringify({ token: fakeToken(), user: user || { id: 1, fullName: 'Asha Kumar', email: 'asha@example.com' } })
  )
}

export function jsonResponse(body, status) {
  const code = status || 200
  return Promise.resolve({
    ok: code >= 200 && code < 300,
    status: code,
    json: () => Promise.resolve(body),
    blob: () => Promise.resolve(new Blob(['x'])),
  })
}

// routes: { 'GET /students/me': body | (url, options) => body }  Unknown routes answer 404.
export function mockFetch(routes) {
  const calls = []
  global.fetch = jest.fn((url, options) => {
    const method = (options && options.method) || 'GET'
    const path = String(url).replace('http://localhost:8080/api', '')
    calls.push({ method, path, options })
    const key = method + ' ' + path
    if (key in routes) {
      const value = routes[key]
      const result = typeof value === 'function' ? value(path, options) : value
      if (result && result.__status) {
        return jsonResponse(result.body, result.__status)
      }
      return jsonResponse(result)
    }
    return jsonResponse({ message: 'No mock for ' + key }, 404)
  })
  global.__calls = calls
  return calls
}

export function status(code, body) {
  return { __status: code, body: body }
}

export function renderApp(path) {
  return render(
    <MemoryRouter initialEntries={[path || '/']}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  )
}
