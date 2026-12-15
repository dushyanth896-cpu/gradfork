import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAll } from '../services/api.js'
import { getCareerSuggestions, getSkillSuggestions, getPreparationPlan, getCareerExplanation } from '../services/aiService.js'
import AiResult from '../components/AiResult.jsx'
import Loading from '../components/Loading.jsx'

const PATHS = ['Higher Studies', 'Government Jobs', 'Private Jobs']

// Four optional AI features. The rest of GradFork works without them.
function AiSuggestions() {
  const [profile, setProfile] = useState(null)
  const [privateJobs, setPrivateJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')

  const [tab, setTab] = useState('career')
  const [path, setPath] = useState('Private Jobs')
  const [weeks, setWeeks] = useState(12)
  const [jobId, setJobId] = useState('')
  const [running, setRunning] = useState(false)
  const [results, setResults] = useState({}) // result per tab
  const [errors, setErrors] = useState({}) // error text per tab

  useEffect(() => {
    Promise.all([getAll('/students/me'), getAll('/private-jobs')])
      .then((r) => {
        setProfile(r[0])
        setPrivateJobs(r[1])
        setLoading(false)
      })
      .catch((err) => {
        setLoadError(err.message)
        setLoading(false)
      })
  }, [])

  const complete = profile && profile.department && profile.qualification && profile.cgpa !== null && profile.cgpa !== undefined

  function run() {
    if (running) {
      return
    }
    setRunning(true)
    setErrors({ ...errors, [tab]: '' })
    let request
    if (tab === 'career') {
      request = getCareerSuggestions()
    } else if (tab === 'skills') {
      request = getSkillSuggestions(jobId === '' ? [] : [Number(jobId)])
    } else if (tab === 'plan') {
      request = getPreparationPlan(path, Number(weeks))
    } else {
      request = getCareerExplanation(path)
    }
    request
      .then((data) => {
        setResults({ ...results, [tab]: data })
        setRunning(false)
      })
      .catch((err) => {
        setErrors({ ...errors, [tab]: err.message })
        setRunning(false)
      })
  }

  if (loading) {
    return <Loading />
  }

  const tabs = [
    ['career', 'Career suggestions'],
    ['skills', 'Skills to improve'],
    ['plan', 'Preparation plan'],
    ['explain', 'Explain a career path'],
  ]

  return (
    <div className="container-xl py-4">
      <h1 className="h2 mb-1">AI Career Suggestions</h1>
      <p className="text-secondary">
        Optional ideas written by an AI model. They are suggestions only: they do not decide eligibility and they are
        not guaranteed to be correct.
      </p>

      {loadError && <div className="alert alert-danger">{loadError}</div>}

      {!complete && !loadError && (
        <div className="alert alert-warning">
          Please complete your profile (department, highest qualification and CGPA) first.{' '}
          <Link to="/profile">Go to profile</Link>
        </div>
      )}

      <div className="card gf-card mb-3">
        <div className="card-body">
          <p className="small text-secondary mb-2">
            Privacy: only your academic details, skills and preferences are sent. Your name, email, password and login
            token are never sent to the AI service.
          </p>

          <ul className="nav nav-tabs mb-3" role="tablist">
            {tabs.map((t) => (
              <li className="nav-item" key={t[0]}>
                <button type="button" role="tab" aria-selected={tab === t[0]} className={'nav-link' + (tab === t[0] ? ' active' : '')} onClick={() => setTab(t[0])}>
                  {t[1]}
                </button>
              </li>
            ))}
          </ul>

          <div className="row g-3 align-items-end">
            {tab === 'career' && (
              <div className="col-12 text-secondary">Suggests which direction may suit your profile, using the records stored in GradFork.</div>
            )}
            {tab === 'skills' && (
              <div className="col-md-6">
                <label className="form-label" htmlFor="jobId">Compare with</label>
                <select id="jobId" className="form-select" value={jobId} onChange={(e) => setJobId(e.target.value)}>
                  <option value="">All private job roles</option>
                  {privateJobs.map((j) => (
                    <option key={j.id} value={j.id}>{j.jobRole} - {j.companyName}</option>
                  ))}
                </select>
              </div>
            )}
            {(tab === 'plan' || tab === 'explain') && (
              <div className="col-md-4">
                <label className="form-label" htmlFor="path">Career path</label>
                <select id="path" className="form-select" value={path} onChange={(e) => setPath(e.target.value)}>
                  {PATHS.map((p) => (<option key={p} value={p}>{p}</option>))}
                </select>
              </div>
            )}
            {tab === 'plan' && (
              <div className="col-md-3">
                <label className="form-label" htmlFor="weeks">Weeks available</label>
                <input id="weeks" type="number" min="1" max="52" className="form-control" value={weeks} onChange={(e) => setWeeks(e.target.value)} />
              </div>
            )}
            <div className="col-md-4">
              <button type="button" className="btn btn-primary" disabled={!complete || running} onClick={run}>
                {running ? 'Asking the AI...' : results[tab] ? 'Generate again' : 'Generate'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {running && <Loading text="Waiting for the AI service. This can take up to half a minute..." />}

      {errors[tab] && !running && (
        <div className="alert alert-danger" role="alert">
          {errors[tab]}
          <div className="small mt-1">The rest of GradFork (comparison and roadmap) still works without AI.</div>
        </div>
      )}

      {results[tab] && !running && <AiResult result={results[tab]} />}

      {tab === 'plan' && results.plan && !running && (
        <p className="mt-3">
          Want to track it? <Link to="/roadmap">Open your roadmap</Link> and tick the activities as you go.
        </p>
      )}
    </div>
  )
}

export default AiSuggestions
