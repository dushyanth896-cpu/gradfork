import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { getAll } from '../services/api.js'
import { buildRoadmap, loadCareer } from '../roadmapData.js'
import Loading from '../components/Loading.jsx'
import Message from '../components/Message.jsx'

function Dashboard() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [counts, setCounts] = useState({ courses: 0, gov: 0, priv: 0 })
  const [tasks, setTasks] = useState([])
  const [resume, setResume] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      getAll('/students/me'),
      getAll('/higher-studies'),
      getAll('/government-jobs'),
      getAll('/private-jobs'),
      getAll('/roadmap'),
      getAll('/files/my-resume'),
    ])
      .then((r) => {
        setProfile(r[0])
        setCounts({ courses: r[1].length, gov: r[2].length, priv: r[3].length })
        setTasks(r[4])
        setResume(r[5])
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [])

  if (loading) {
    return <Loading />
  }

  const complete = profile && profile.department && profile.qualification && profile.cgpa !== null && profile.cgpa !== undefined
  const career = loadCareer(user.id) || (profile && ['Higher Studies', 'Government Jobs', 'Private Jobs'].includes(profile.careerPreference) ? profile.careerPreference : '')
  const roadmap = career ? buildRoadmap(career, tasks) : null

  return (
    <div className="container-xl py-4">
      <h1 className="h2 mb-1">Hello, {user.fullName}</h1>
      <p className="text-secondary">Here is where you stand today.</p>
      <Message error={error} />

      {!complete && !error && (
        <div className="alert alert-warning d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>Your profile is not complete yet. Add your department, qualification and CGPA to unlock the comparison and AI suggestions.</span>
          <Link to="/profile" className="btn btn-sm btn-primary">Complete profile</Link>
        </div>
      )}

      <div className="row g-3 mb-4">
        {[
          ['Higher Studies', counts.courses, '/higher-studies', 'courses listed'],
          ['Government Jobs', counts.gov, '/government-jobs', 'posts listed'],
          ['Private Jobs', counts.priv, '/private-jobs', 'roles listed'],
        ].map((item) => (
          <div className="col-md-4" key={item[0]}>
            <div className="card gf-card h-100">
              <div className="card-body">
                <div className="text-secondary small text-uppercase">{item[0]}</div>
                <div className="gf-stat">{item[1]}</div>
                <div className="small text-secondary mb-2">{item[3]}</div>
                <Link to={item[2]}>Browse</Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="row g-3">
        <div className="col-lg-6">
          <div className="card gf-card h-100">
            <div className="card-body">
              <h2 className="h5">Preparation progress</h2>
              {roadmap ? (
                <>
                  <p className="mb-1">{roadmap.title}</p>
                  <div className="progress mb-2" role="progressbar" aria-label="Overall roadmap progress" aria-valuenow={roadmap.percent} aria-valuemin="0" aria-valuemax="100" style={{ height: '14px' }}>
                    <div className="progress-bar" style={{ width: roadmap.percent + '%' }}></div>
                  </div>
                  <p className="small text-secondary">
                    {roadmap.percent}% &middot; {roadmap.completedActivities} of {roadmap.totalActivities} activities &middot; {roadmap.completedStages} of {roadmap.totalStages} stages
                  </p>
                  <Link to="/roadmap" className="btn btn-sm btn-primary">Continue roadmap</Link>
                </>
              ) : (
                <>
                  <p className="text-secondary">You have not chosen a career path yet.</p>
                  <Link to="/roadmap" className="btn btn-sm btn-primary">Choose a roadmap</Link>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="card gf-card h-100">
            <div className="card-body">
              <h2 className="h5">Next steps</h2>
              <ul className="list-unstyled mb-0">
                <li className="mb-2">{complete ? '✓' : '○'} <Link to="/profile">Complete your profile</Link></li>
                <li className="mb-2">{resume ? '✓' : '○'} <Link to="/profile">Upload your resume (optional)</Link></li>
                <li className="mb-2">○ <Link to="/comparison">Compare your career options</Link></li>
                <li className="mb-2">○ <Link to="/ai-suggestions">Ask for AI suggestions</Link></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
