import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loginAs, mockFetch, renderApp, status } from './testUtils.jsx'
import { analyseCareers, getRequiredLevel, profileNotes } from '../careerLogic.js'
import { render } from '@testing-library/react'
import AiResult from '../components/AiResult.jsx'
import { checkResumeFile } from '../services/fileService.js'

beforeEach(() => {
  localStorage.clear()
  window.scrollTo = jest.fn()
  loginAs()
})

const PROFILE = { name: 'Asha', email: 'asha@example.com', department: 'CSE', qualification: "Bachelor's Degree", cgpa: 8.2, skills: 'Java, SQL', careerPreference: 'Not Sure' }

describe('Profile', () => {
  test('loads, validates and saves the profile', async () => {
    const calls = mockFetch({
      'GET /students/me': { name: 'Asha', email: 'asha@example.com' },
      'GET /files/my-resume': null,
      'PUT /students/me': (p, o) => ({ ...JSON.parse(o.body), email: 'asha@example.com' }),
    })
    renderApp('/profile')
    expect(await screen.findByDisplayValue('asha@example.com')).toHaveAttribute('readonly')
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(screen.getByText('Department is required.')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/Department/), 'CSE')
    await userEvent.selectOptions(screen.getByLabelText(/Highest qualification/), "Bachelor's Degree")
    await userEvent.type(screen.getByLabelText(/CGPA/), '11')
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(screen.getByText('CGPA must be between 0 and 10.')).toBeInTheDocument()

    await userEvent.clear(screen.getByLabelText(/CGPA/))
    await userEvent.type(screen.getByLabelText(/CGPA/), '8.2')
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }))
    expect(await screen.findByText('Profile saved.')).toBeInTheDocument()
    const put = calls.find((c) => c.method === 'PUT')
    expect(JSON.parse(put.options.body)).toMatchObject({ department: 'CSE', cgpa: 8.2 })
    expect(JSON.parse(put.options.body).email).toBeUndefined()
  })
})

describe('Resume upload', () => {
  test('browser-side file checks', () => {
    expect(checkResumeFile(new File(['x'], 'a.txt'))).toMatch(/Only PDF/)
    expect(checkResumeFile(new File([new ArrayBuffer(3 * 1024 * 1024)], 'a.pdf'))).toMatch(/too large/)
    expect(checkResumeFile(new File(['%PDF'], 'a.pdf'))).toBe('')
    expect(checkResumeFile(null)).toMatch(/choose/)
  })

  test('uploading a PDF shows it; a wrong file is refused without calling the server', async () => {
    const calls = mockFetch({
      'GET /students/me': PROFILE,
      'GET /files/my-resume': null,
      'POST /files/upload': { id: 3, originalName: 'cv.pdf', sizeBytes: 2048, uploadedAt: '2026-12-13T10:00:00' },
    })
    renderApp('/profile')
    const input = await screen.findByLabelText('Upload resume')
    await userEvent.upload(input, new File(['hello'], 'notes.txt', { type: 'text/plain' }), { applyAccept: false })
    expect(screen.getByText('Only PDF files are allowed.')).toBeInTheDocument()
    expect(calls.filter((c) => c.method === 'POST')).toHaveLength(0)

    await userEvent.upload(input, new File(['%PDF-1.4'], 'cv.pdf', { type: 'application/pdf' }))
    expect(await screen.findByText('Resume uploaded.')).toBeInTheDocument()
    expect(screen.getByText('cv.pdf')).toBeInTheDocument()
    expect(calls.find((c) => c.method === 'POST').options.body).toBeInstanceOf(FormData)
  })
})

describe('Opportunity pages', () => {
  const course = { id: 1, courseName: '[SAMPLE] MS', universityName: 'Sample U', country: 'India', minimumCgpa: 7.5, estimatedFees: 100000, applicationDeadline: null, officialWebsite: 'https://example.com/x' }

  test('lists records, searches and shows empty-state', async () => {
    mockFetch({ 'GET /higher-studies': [course, { ...course, id: 2, courseName: 'MBA', country: 'Canada' }] })
    renderApp('/higher-studies')
    expect(await screen.findByText('[SAMPLE] MS')).toBeInTheDocument()
    expect(screen.queryByText('Sample', { exact: true })).not.toBeInTheDocument()
  expect(screen.getByText('MS')).toBeInTheDocument()
    expect(screen.getByText('Showing 2 of 2')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText('Search'), 'canada')
    expect(screen.getByText('Showing 1 of 2')).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Search'))
    await userEvent.type(screen.getByLabelText('Search'), 'zzz')
    expect(screen.getByText('No records match your search.')).toBeInTheDocument()
  })

  test('adding a record validates then POSTs', async () => {
    const calls = mockFetch({ 'GET /private-jobs': [], 'POST /private-jobs': (p, o) => ({ id: 5, ...JSON.parse(o.body) }) })
    renderApp('/private-jobs')
    expect(await screen.findByText(/No records yet/)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: '+ Add Job' }))
    await userEvent.click(screen.getByRole('button', { name: 'Add Job' }))
    expect(screen.getByText('Job role is required.')).toBeInTheDocument()
    await userEvent.type(screen.getByLabelText(/Job role/), 'Developer')
    await userEvent.type(screen.getByLabelText(/Company/), 'Acme')
    await userEvent.type(screen.getByLabelText('Application link'), 'javascript:alert(1)')
    await userEvent.click(screen.getByRole('button', { name: 'Add Job' }))
    expect(screen.getByText(/must start with http/)).toBeInTheDocument()
    await userEvent.clear(screen.getByLabelText('Application link'))
    await userEvent.click(screen.getByRole('button', { name: 'Add Job' }))
    expect(await screen.findByText('Job added successfully')).toBeInTheDocument()
    expect(JSON.parse(calls.find((c) => c.method === 'POST').options.body)).toMatchObject({ jobRole: 'Developer', companyName: 'Acme', minimumCgpa: 0 })
  })

  test('a javascript: link saved earlier is never rendered as a link', async () => {
    mockFetch({ 'GET /higher-studies': [{ ...course, officialWebsite: 'javascript:alert(1)' }] })
    renderApp('/higher-studies')
    await screen.findByText('[SAMPLE] MS')
    expect(screen.queryByRole('link', { name: 'Visit' })).not.toBeInTheDocument()
  })

  test('delete asks for confirmation', async () => {
    const calls = mockFetch({ 'GET /higher-studies': [course], 'DELETE /higher-studies/1': status(204, null) })
    renderApp('/higher-studies')
    await userEvent.click(await screen.findByRole('button', { name: 'Delete' }))
    expect(calls.filter((c) => c.method === 'DELETE')).toHaveLength(0)
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))
    expect(calls.filter((c) => c.method === 'DELETE')).toHaveLength(0)
  })
})

describe('AI suggestions page', () => {
  const ROUTES = { 'GET /students/me': PROFILE, 'GET /private-jobs': [] }

  test('shows sections and the disclaimer', async () => {
    mockFetch({
      ...ROUTES,
      'POST /ai/career-suggestions': {
        model: 'm/x', disclaimer: 'These are AI-generated suggestions, not verified facts.',
        sections: [{ heading: 'Reasons', items: ['Good CGPA'], text: '' }],
      },
    })
    renderApp('/ai-suggestions')
    await userEvent.click(await screen.findByRole('button', { name: 'Generate' }))
    expect(await screen.findByText('Reasons')).toBeInTheDocument()
    expect(screen.getByText('Good CGPA')).toBeInTheDocument()
    expect(screen.getAllByText(/not verified facts/).length).toBeGreaterThan(0)
  })

  test('a failing AI service shows a friendly message and the page stays usable', async () => {
    mockFetch({ ...ROUTES, 'POST /ai/career-suggestions': status(503, { message: 'AI suggestions are not set up on this server.' }) })
    renderApp('/ai-suggestions')
    await userEvent.click(await screen.findByRole('button', { name: 'Generate' }))
    expect(await screen.findByText(/not set up on this server/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate' })).toBeEnabled()
  })

  test('incomplete profile disables the button', async () => {
    mockFetch({ 'GET /students/me': { name: 'A' }, 'GET /private-jobs': [] })
    renderApp('/ai-suggestions')
    expect(await screen.findByText(/complete your profile/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Generate' })).toBeDisabled()
  })

  test('preparation plan sends path and weeks', async () => {
    const calls = mockFetch({ ...ROUTES, 'POST /ai/preparation-plan': { model: 'm', disclaimer: 'd', sections: [{ heading: 'Plan Overview', items: [], text: 'Ok' }] } })
    renderApp('/ai-suggestions')
    await userEvent.click(await screen.findByRole('tab', { name: 'Preparation plan' }))
    await userEvent.selectOptions(screen.getByLabelText('Career path'), 'Government Jobs')
    await userEvent.click(screen.getByRole('button', { name: 'Generate' }))
    await screen.findByText('Plan Overview')
    expect(JSON.parse(calls.find((c) => c.path === '/ai/preparation-plan').options.body)).toEqual({ careerPath: 'Government Jobs', weeksAvailable: 12 })
  })

  test('AI text is shown as plain text, never as HTML', () => {
    const { container } = render(<AiResult result={{ model: 'm', disclaimer: 'd', sections: [{ heading: 'Reasons', items: ['<img src=x onerror=alert(1)>'], text: '' }] }} />)
    expect(container.querySelector('img')).toBeNull()
    expect(screen.getByText('<img src=x onerror=alert(1)>')).toBeInTheDocument()
  })
})

describe('Career comparison page', () => {
  test('runs the rule-based comparison and offers the roadmap', async () => {
    mockFetch({
      'GET /students/me': PROFILE,
      'GET /higher-studies': [{ id: 1, courseName: 'M.Tech CS', universityName: 'U', country: 'India', minimumCgpa: 7, estimatedFees: 1 }],
      'GET /government-jobs': [{ id: 1, jobName: 'JE', organization: 'Org', qualification: 'Diploma', ageLimit: 30, location: 'All India' }],
      'GET /private-jobs': [{ id: 1, jobRole: 'Dev', companyName: 'Co', requiredSkills: 'Java, SQL', minimumCgpa: 6, location: 'Chennai' }],
    })
    renderApp('/comparison')
    await userEvent.click(await screen.findByRole('button', { name: 'Analyse my career options' }))
    expect(await screen.findByTestId('path-higher')).toBeInTheDocument()
    expect(screen.getByTestId('path-private')).toBeInTheDocument()
    expect(screen.getAllByRole('button', { name: /Start This Career Roadmap/ }).length).toBeGreaterThan(0)
    expect(screen.getByText(/not an official eligibility decision/)).toBeInTheDocument()
  })

  test('missing qualification gives "More information required"', async () => {
    mockFetch({ 'GET /students/me': { name: 'A', department: 'CSE' }, 'GET /higher-studies': [], 'GET /government-jobs': [], 'GET /private-jobs': [] })
    renderApp('/comparison')
    await userEvent.click(await screen.findByRole('button', { name: 'Analyse my career options' }))
    expect(await screen.findByText('More information required')).toBeInTheDocument()
  })
})

describe('careerLogic (plain functions)', () => {
  test('required level is read from qualification text', () => {
    expect(getRequiredLevel('B.E./B.Tech or Diploma')).toBe(3)
    expect(getRequiredLevel('Master degree')).toBe(5)
  })
  test('qualification gap makes a course not met, and AI is never involved', () => {
    const student = { qualification: 'Diploma', cgpa: 9, skills: '', department: 'EEE' }
    const result = analyseCareers(student, 'Not Sure', [{ courseName: 'M.Tech X', universityName: 'U', country: 'IN', minimumCgpa: 6, estimatedFees: 0 }], [], [])
    expect(result.paths[0].missing.join(' ')).toMatch(/needs Bachelor/)
  })
  test('budget and location notes are informational', () => {
    const notes = profileNotes({ approximateBudget: 150000, preferredLocation: 'Chennai' }, [{ estimatedFees: 100000, country: 'India' }, { estimatedFees: 900000, country: 'Canada' }], [], [{ location: 'Chennai' }])
    expect(notes[0]).toMatch(/1 of 2 courses/)
    expect(notes[1]).toMatch(/1 private jobs/)
  })
})
