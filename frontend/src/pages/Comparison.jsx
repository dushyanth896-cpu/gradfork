import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getAll } from '../services/api.js'
import { analyseCareers, profileNotes, INTEREST_OPTIONS } from '../careerLogic.js'
import { saveCareer } from '../roadmapData.js'
import Message from '../components/Message.jsx'
import Loading from '../components/Loading.jsx'
import PathCard from '../components/PathCard.jsx'

// The comparison is plain JavaScript (careerLogic.js). It does NOT use AI, so it works even if OpenRouter is down.
function Comparison() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [student, setStudent] = useState(null)
  const [courses, setCourses] = useState([])
  const [govJobs, setGovJobs] = useState([])
  const [privateJobs, setPrivateJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [interest, setInterest] = useState('Not Sure')
  const [result, setResult] = useState(null) // stays null until the button is clicked

  useEffect(() => {
    Promise.all([getAll('/students/me'), getAll('/higher-studies'), getAll('/government-jobs'), getAll('/private-jobs')])
      .then((r) => {
        setStudent(r[0])
        setInterest(r[0].careerPreference || 'Not Sure')
        setCourses(r[1])
        setGovJobs(r[2])
        setPrivateJobs(r[3])
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  function handleAnalyse() {
    setResult(analyseCareers(student, interest, courses, govJobs, privateJobs))
  }

  // Remember the chosen path (for this user) and open the Roadmap page.
  function startRoadmap(path) {
    saveCareer(path.title, user.id)
    navigate('/roadmap')
  }

  function isBest(path) {
    return result.recommendation.bestPaths.some((p) => p.key === path.key)
  }

  function factorNote(path, key) {
    return path.factors.find((f) => f.key === key).note
  }

  const best = result ? result.recommendation.bestPaths : []

  if (loading) {
    return <Loading />
  }

  return (
    <div className="container-xl py-4">
      <h1 className="h2 mb-1">Career Comparison</h1>
      <p className="text-secondary">
        Compare Higher Studies, Government Jobs and Private Jobs using your qualification, CGPA and skills.
        This comparison uses fixed rules, not AI.
      </p>
      <Message error={error} />

      {student && (
        <div className="card gf-card mb-3">
          <div className="card-body">
            <h2 className="h5">1. Your profile</h2>
            <div className="row g-3 mb-3">
              <div className="col-6 col-md-3"><div className="small text-secondary">Highest qualification</div><strong>{student.qualification || 'Not set'}</strong></div>
              <div className="col-6 col-md-3"><div className="small text-secondary">Department</div><strong>{student.department || 'Not set'}</strong></div>
              <div className="col-6 col-md-3"><div className="small text-secondary">CGPA</div><strong>{student.cgpa ?? 'Not set'}</strong></div>
              <div className="col-6 col-md-3"><div className="small text-secondary">Skills</div><strong>{student.skills || 'Not listed'}</strong></div>
            </div>

            {(!student.qualification || student.cgpa === null || student.cgpa === undefined) && (
              <div className="alert alert-info py-2">
                Your profile is missing some information. <Link to="/profile">Complete your profile</Link> for a better result.
                Without a qualification the result will say "More information required".
              </div>
            )}

            <div className="row g-2 align-items-end">
              <div className="col-md-4">
                <label className="form-label" htmlFor="interest">Career interest (optional)</label>
                <select id="interest" className="form-select" value={interest} onChange={(e) => { setInterest(e.target.value); setResult(null) }}>
                  {INTEREST_OPTIONS.map((o) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-4">
                <button type="button" className="btn btn-primary" onClick={handleAnalyse}>Analyse my career options</button>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="small text-secondary">
        Results use the records stored in GradFork ({courses.length} courses, {govJobs.length} government jobs,
        {' '}{privateJobs.length} private jobs).
      </p>

      {result && (
        <div>
          <h2 className="h4 mt-4">2. Career comparison</h2>
          <div className="row g-3 mb-4">
            {result.paths.map((path) => (
              <div className="col-lg-4" key={path.key}>
                <PathCard path={path} isBest={isBest(path)} />
              </div>
            ))}
          </div>

          <div className="card gf-card mb-4">
            <div className="card-body">
              <h2 className="h4">3. Best matching career path for your current profile</h2>

              {result.recommendation.status === 'more-info' ? (
                <div>
                  <h3 className="h5">More information required</h3>
                  <p>There is not enough information to give a recommendation. Please provide:</p>
                  <ul>
                    {result.recommendation.neededInfo.map((text, index) => (
                      <li key={index}>{text}</li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div>
                  <h3 className="h5">{best.length === 1 ? best[0].title : best.map((p) => p.title).join(' and ') + ' are equally suitable'}</h3>
                  <p>
                    {best.length === 1
                      ? 'This path has the highest score for your current profile.'
                      : 'These paths have similar scores, so no single winner is chosen.'}{' '}
                    Scores use only the factors that could be checked.
                  </p>

                  <h4 className="h6">Why it matches your profile</h4>
                  {result.recommendation.reasons.length > 0 ? (
                    <ul>{result.recommendation.reasons.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  ) : (
                    <p>No factor matched strongly. See the cards above for details.</p>
                  )}

                  <h4 className="h6">What you can improve</h4>
                  {result.recommendation.improve.length > 0 ? (
                    <ul>{result.recommendation.improve.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  ) : (
                    <p>Nothing to improve was found from the available information.</p>
                  )}

                  <h4 className="h6">Additional information needed</h4>
                  {result.recommendation.neededInfo.length > 0 ? (
                    <ul>{result.recommendation.neededInfo.map((t, i) => <li key={i}>{t}</li>)}</ul>
                  ) : (
                    <p>None. All factors available for these paths were checked.</p>
                  )}

                  <div className="d-flex flex-wrap gap-2">
                    {best.map((path) => (
                      <button type="button" className="btn btn-success" key={path.key} onClick={() => startRoadmap(path)}>
                        Start This Career Roadmap{best.length > 1 ? ' - ' + path.title : ''}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <h2 className="h4">4. Side-by-side comparison</h2>
          <div className="gf-table-wrap mb-4">
            <table className="table table-bordered bg-white align-top small">
              <thead className="table-light">
                <tr>
                  <th></th>
                  {result.paths.map((p) => (<th key={p.key}>{p.title}</th>))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th>Match score</th>
                  {result.paths.map((p) => (
                    <td key={p.key}>{p.score === null ? 'Not enough information' : 'About ' + p.score + '% (' + p.label + ')'}</td>
                  ))}
                </tr>
                <tr><th>Qualification suitability</th>{result.paths.map((p) => (<td key={p.key}>{factorNote(p, 'qualification')}</td>))}</tr>
                <tr><th>CGPA suitability</th>{result.paths.map((p) => (<td key={p.key}>{factorNote(p, 'cgpa')}</td>))}</tr>
                <tr><th>Skills suitability</th>{result.paths.map((p) => (<td key={p.key}>{factorNote(p, 'skills')}</td>))}</tr>
                <tr><th>Preparation requirements</th>{result.paths.map((p) => (<td key={p.key}>{p.prep}</td>))}</tr>
                <tr><th>Estimated expenses / salary</th>{result.paths.map((p) => (<td key={p.key}>{p.money}</td>))}</tr>
                <tr><th>Important considerations</th>{result.paths.map((p) => (<td key={p.key}>{p.considerations}</td>))}</tr>
              </tbody>
            </table>
          </div>

          <div className="card gf-card mb-4">
            <div className="card-body">
              <h2 className="h5">Budget and location (for your information)</h2>
              <p className="small text-secondary">These notes are not part of the score.</p>
              <ul className="mb-0">
                {profileNotes(student, courses, govJobs, privateJobs).map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>
          </div>

          <div className="card gf-card mb-4">
            <div className="card-body">
              <h2 className="h5">5. Next steps</h2>
              {best.length === 0 ? (
                <p>Complete the missing information above, then analyse again.</p>
              ) : (
                best.map((path) => (
                  <div key={path.key}>
                    <h3 className="h6">{path.title}</h3>
                    <ul>{path.nextSteps.map((s, i) => <li key={i}>{s}</li>)}</ul>
                  </div>
                ))
              )}
              <Link to="/ai-suggestions" className="btn btn-outline-primary me-2">Get AI suggestions</Link>
              <Link to="/roadmap" className="btn btn-outline-primary">Open roadmap</Link>
            </div>
          </div>

          <p className="small text-secondary">
            This comparison is an indication based on your profile and the listed records. It is not an official eligibility
            decision or a guarantee of admission or employment.
          </p>
        </div>
      )}
    </div>
  )
}

export default Comparison
