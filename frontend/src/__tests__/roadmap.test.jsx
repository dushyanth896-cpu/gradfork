import { screen, within, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loginAs, mockFetch, renderApp } from './testUtils.jsx'

const PROFILE = { name: 'Asha', department: 'CSE', qualification: "Bachelor's Degree", cgpa: 8, careerPreference: 'Higher Studies' }

// A tiny fake backend for /roadmap that keeps its rows in memory, like the real one would in MySQL.

function withBackend(initial) {
  let rows = initial || []
  let nextId = 100
  const calls = mockFetch({})
  global.fetch = jest.fn((url, options) => {
    const method = (options && options.method) || 'GET'
    const path = String(url).replace('http://localhost:8080/api', '')
    calls.push({ method, path, options })
    const ok = (body, code) => Promise.resolve({ ok: true, status: code || 200, json: () => Promise.resolve(body) })
    if (method === 'GET' && path === '/students/me') return ok(PROFILE)
    if (method === 'GET' && path === '/roadmap') return ok(rows)
    if (method === 'POST' && path === '/roadmap') {
      const row = { id: nextId++, ...JSON.parse(options.body) }
      rows = [...rows, row]
      return ok(row, 201)
    }
    const m = path.match(/^\/roadmap\/(\d+)$/)
    if (m && method === 'PUT') {
      const id = Number(m[1])
      rows = rows.map((r) => (r.id === id ? { ...r, ...JSON.parse(options.body) } : r))
      return ok(rows.find((r) => r.id === id))
    }
    if (m && method === 'DELETE') {
      rows = rows.filter((r) => r.id !== Number(m[1]))
      return Promise.resolve({ ok: true, status: 204, json: () => Promise.resolve(null) })
    }
    return Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({ message: 'No mock' }) })
  })
  return calls
}

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = jest.fn()
  loginAs()
})

test('opening the page saves nothing (no duplicate rows on load)', async () => {
  const calls = withBackend()
  renderApp('/roadmap')
  expect(await screen.findByText('Higher Studies Career Path')).toBeInTheDocument()
  expect(calls.filter((c) => c.method !== 'GET')).toHaveLength(0)
  // a refresh (second render) still saves nothing
  renderApp('/roadmap')
  await screen.findAllByText('Higher Studies Career Path')
  expect(calls.filter((c) => c.method !== 'GET')).toHaveLength(0)
})

test('the career path from the profile is used as the starting roadmap', async () => {
  withBackend()
  renderApp('/roadmap')
  expect(await screen.findByText('Higher Studies Career Path')).toBeInTheDocument()
  expect(screen.getByText('0%')).toBeInTheDocument()
  expect(screen.getByText('0/4')).toBeInTheDocument() // 0 of 4 stages
})

test('ticking a default activity saves ONE row, progress updates, unticking updates the same row', async () => {
  const calls = withBackend()
  renderApp('/roadmap')
  const box = await screen.findByLabelText('Mark "Check CGPA and academic requirements" as completed')
  expect(box).not.toBeChecked()

  await userEvent.click(box)
  await waitFor(() => expect(screen.getByLabelText('Mark "Check CGPA and academic requirements" as completed')).toBeChecked())
  const posts = calls.filter((c) => c.method === 'POST')
  expect(posts).toHaveLength(1)
  const sent = JSON.parse(posts[0].options.body)
  expect(sent).toMatchObject({ taskName: 'Check CGPA and academic requirements', careerCategory: 'Higher Studies', phase: 'Academic Preparation', status: 'Completed' })
  expect(sent.userId).toBeUndefined() // the owner is never sent: the server takes it from the JWT
  expect(screen.getByText('1/18')).toBeInTheDocument() // 1 of 18 activities in the Higher Studies template

  await userEvent.click(screen.getByLabelText('Mark "Check CGPA and academic requirements" as completed'))
  await waitFor(() => expect(screen.getByLabelText('Mark "Check CGPA and academic requirements" as completed')).not.toBeChecked())
  expect(calls.filter((c) => c.method === 'POST')).toHaveLength(1) // still one POST
  const puts = calls.filter((c) => c.method === 'PUT')
  expect(puts).toHaveLength(1)
  expect(JSON.parse(puts[0].options.body).status).toBe('Pending')
})

test('a stage is completed only when all its activities are done', async () => {
  const names = ['Check CGPA and academic requirements', 'Identify suitable courses', 'Research universities', 'Shortlist universities based on budget and preferences']
  const saved = names.map((n, i) => ({ id: i + 1, taskName: n, description: '', careerCategory: 'Higher Studies', phase: 'Academic Preparation', status: 'Completed' }))
  withBackend(saved.slice(0, 3))
  renderApp('/roadmap')
  await screen.findByText('Higher Studies Career Path')
  const stage1 = screen.getByTestId('stage-1')
  expect(within(stage1).getByText('Progress: 3/4 completed')).toBeInTheDocument()
  expect(within(stage1).queryByText('Completed')).not.toBeInTheDocument()

  await userEvent.click(within(stage1).getByLabelText('Mark "Shortlist universities based on budget and preferences" as completed'))
  await waitFor(() => expect(within(screen.getByTestId('stage-1')).getByText('Progress: 4/4 completed')).toBeInTheDocument())
  expect(within(screen.getByTestId('stage-1')).getByText('Completed')).toBeInTheDocument()
})

test('custom activity: add, edit and delete', async () => {
  const calls = withBackend()
  renderApp('/roadmap')
  await screen.findByText('Higher Studies Career Path')

  await userEvent.click(screen.getByRole('button', { name: '+ Add custom activity' }))
  await userEvent.type(screen.getByLabelText('Activity name'), 'Book IELTS slot')
  await userEvent.click(screen.getByRole('button', { name: 'Add activity' }))
  expect(await screen.findByText('Custom activity added')).toBeInTheDocument()
  expect(screen.getByText('Book IELTS slot')).toBeInTheDocument()
  expect(JSON.parse(calls.find((c) => c.method === 'POST').options.body)).toMatchObject({ taskName: 'Book IELTS slot', phase: 'Academic Preparation', status: 'Pending' })

  await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
  const nameBox = screen.getByLabelText('Activity name')
  await userEvent.clear(nameBox)
  await userEvent.type(nameBox, 'Book TOEFL slot')
  await userEvent.click(screen.getByRole('button', { name: 'Update activity' }))
  expect(await screen.findByText('Custom activity updated')).toBeInTheDocument()
  expect(screen.getByText('Book TOEFL slot')).toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: 'Delete' }))
  const dialog = screen.getByRole('dialog')
  await userEvent.click(within(dialog).getByRole('button', { name: 'Delete' }))
  expect(await screen.findByText('Custom activity deleted')).toBeInTheDocument()
  expect(screen.queryByText('Book TOEFL slot')).not.toBeInTheDocument()
})

test('a custom activity cannot copy the name of a default activity', async () => {
  const calls = withBackend()
  renderApp('/roadmap')
  await screen.findByText('Higher Studies Career Path')
  await userEvent.click(screen.getByRole('button', { name: '+ Add custom activity' }))
  await userEvent.type(screen.getByLabelText('Activity name'), 'Research universities')
  await userEvent.click(screen.getByRole('button', { name: 'Add activity' }))
  expect(screen.getByText(/already a default activity/)).toBeInTheDocument()
  expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0)
})

test('switching career path shows its own roadmap and remembers it per user', async () => {
  withBackend()
  renderApp('/roadmap')
  await screen.findByText('Higher Studies Career Path')
  await userEvent.click(screen.getByRole('button', { name: /Government Jobs/ }))
  expect(screen.getByText('Government Job Career Path')).toBeInTheDocument()
  expect(localStorage.getItem('gradforkCareer_1')).toBe('Government Jobs')
})

test('expand all and collapse all', async () => {
  withBackend()
  renderApp('/roadmap')
  await screen.findByText('Higher Studies Career Path')
  await userEvent.click(screen.getByRole('button', { name: 'Expand all' }))
  expect(screen.getAllByRole('checkbox')).toHaveLength(18)
  await userEvent.click(screen.getByRole('button', { name: 'Collapse all' }))
  expect(screen.queryAllByRole('checkbox')).toHaveLength(0)
})

test('a backend error is shown to the student', async () => {
  const calls = withBackend()
  const original = global.fetch
  global.fetch = jest.fn((url, options) => {
    if (options && options.method === 'POST') {
      return Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({ message: 'Something went wrong on the server. Please try again.' }) })
    }
    return original(url, options)
  })
  renderApp('/roadmap')
  await userEvent.click(await screen.findByLabelText('Mark "Check CGPA and academic requirements" as completed'))
  expect(await screen.findByText('Something went wrong on the server. Please try again.')).toBeInTheDocument()
})
