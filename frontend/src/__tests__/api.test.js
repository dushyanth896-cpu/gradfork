import { getAll, addItem, deleteItem, uploadFile, setUnauthorizedHandler } from '../services/api.js'
import { fakeToken } from './fakeToken.js'

function fakeResponse(status, body) {
  return Promise.resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve(body) })
}

beforeEach(() => {
  localStorage.clear()
  setUnauthorizedHandler(null)
})

test('requests carry the JWT in the Authorization header', async () => {
  localStorage.setItem('gradforkAuth', JSON.stringify({ token: fakeToken(), user: { id: 1 } }))
  global.fetch = jest.fn(() => fakeResponse(200, [{ id: 1 }]))
  const data = await getAll('/higher-studies')
  expect(data).toEqual([{ id: 1 }])
  const [url, options] = fetch.mock.calls[0]
  expect(url).toBe('http://localhost:8080/api/higher-studies')
  expect(options.headers.Authorization).toMatch(/^Bearer .+\..+\..+$/)
})

test('no Authorization header is sent when logged out', async () => {
  global.fetch = jest.fn(() => fakeResponse(200, {}))
  await getAll('/health')
  expect(fetch.mock.calls[0][1].headers.Authorization).toBeUndefined()
})

test('POST sends JSON and DELETE with 204 returns null', async () => {
  global.fetch = jest.fn(() => fakeResponse(204, null))
  expect(await deleteItem('/roadmap', 5)).toBeNull()
  expect(fetch.mock.calls[0][0]).toMatch(/\/roadmap\/5$/)
  expect(fetch.mock.calls[0][1].method).toBe('DELETE')

  global.fetch = jest.fn(() => fakeResponse(201, { id: 9 }))
  await addItem('/roadmap', { taskName: 'x' })
  expect(fetch.mock.calls[0][1].headers['Content-Type']).toBe('application/json')
  expect(fetch.mock.calls[0][1].body).toBe('{"taskName":"x"}')
})

test('server error messages are passed on', async () => {
  global.fetch = jest.fn(() => fakeResponse(400, { message: 'CGPA cannot be more than 10' }))
  await expect(addItem('/students/me', {})).rejects.toThrow('CGPA cannot be more than 10')
})

test('a network failure gives a friendly message', async () => {
  global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')))
  await expect(getAll('/students/me')).rejects.toThrow('Cannot connect to the backend')
})

test('401 on a normal request calls the unauthorized handler, 401 on login does not', async () => {
  const handler = jest.fn()
  setUnauthorizedHandler(handler)
  global.fetch = jest.fn(() => fakeResponse(401, { message: 'Please log in to continue.' }))
  await expect(getAll('/students/me')).rejects.toThrow()
  expect(handler).toHaveBeenCalledTimes(1)
  await expect(addItem('/auth/login', {})).rejects.toThrow()
  expect(handler).toHaveBeenCalledTimes(1)
})

test('file upload uses FormData and does not set Content-Type by hand', async () => {
  global.fetch = jest.fn(() => fakeResponse(201, { id: 1 }))
  const file = new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' })
  await uploadFile('/files/upload', file)
  const options = fetch.mock.calls[0][1]
  expect(options.body).toBeInstanceOf(FormData)
  expect(options.body.get('file').name).toBe('cv.pdf')
  expect(options.headers['Content-Type']).toBeUndefined()
})
