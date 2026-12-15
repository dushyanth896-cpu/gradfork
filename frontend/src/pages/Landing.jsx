import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Landing() {
  const { isAuthenticated } = useAuth()

  return (
    <div>
      <section className="gf-hero py-5 mb-5">
        <div className="container-xl py-4">
          <div className="row">
            <div className="col-lg-8">
              <p className="text-uppercase small fw-semibold mb-2" style={{ letterSpacing: '1px', color: '#f2c14e' }}>
                Career guidance for college students
              </p>
              <h1 className="mb-3">Decide what comes after graduation, with a plan you can follow.</h1>
              <p className="lead mb-4">
                GradFork brings Higher Studies, Government Jobs and Private Jobs into one place. Keep your profile,
                compare your options, get AI-written suggestions and tick off a step-by-step roadmap.
              </p>
              <div className="d-flex flex-wrap gap-2">
                {isAuthenticated ? (
                  <Link to="/dashboard" className="btn btn-warning btn-lg">Go to my dashboard</Link>
                ) : (
                  <>
                    <Link to="/register" className="btn btn-warning btn-lg">Create a free account</Link>
                    <Link to="/login" className="btn btn-outline-light btn-lg">Login</Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="container-xl pb-5">
        <h2 className="h3 mb-3">Three paths, one place</h2>
        <div className="row g-3 mb-5">
          <div className="col-md-4">
            <div className="card gf-card gf-path-card h-100">
              <div className="card-body">
                <h3 className="h5">Higher Studies</h3>
                <p className="mb-0 text-secondary">Courses and universities, minimum CGPA, fees, and the tests you may need.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card gf-card gf-path-card gov h-100">
              <div className="card-body">
                <h3 className="h5">Government Jobs</h3>
                <p className="mb-0 text-secondary">Posts, qualifications and exam preparation, always checked against official notifications.</p>
              </div>
            </div>
          </div>
          <div className="col-md-4">
            <div className="card gf-card gf-path-card private h-100">
              <div className="card-body">
                <h3 className="h5">Private Jobs</h3>
                <p className="mb-0 text-secondary">Company roles, the skills they list, and how your skills compare.</p>
              </div>
            </div>
          </div>
        </div>

        <h2 className="h3 mb-3">How it works</h2>
        <div className="row g-3 mb-5">
          {[
            ['Create your profile', 'Add your qualification, CGPA, skills, budget and preferred location.'],
            ['Compare your options', 'A clear, rule-based comparison shows what matches and what is missing.'],
            ['Ask for AI suggestions', 'Optional ideas on direction, skills to improve and a preparation plan.'],
            ['Follow your roadmap', 'Tick activities stage by stage and watch your progress grow.'],
          ].map((step, index) => (
            <div className="col-sm-6 col-lg-3" key={step[0]}>
              <div className="d-flex gap-3">
                <span className="gf-step-number flex-shrink-0">{index + 1}</span>
                <div>
                  <h3 className="h6 mb-1">{step[0]}</h3>
                  <p className="small text-secondary mb-0">{step[1]}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  )
}

export default Landing
