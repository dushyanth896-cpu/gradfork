import StatusBadge from './StatusBadge.jsx'

// One result card for one career path (Higher Studies, Government Jobs or Private Jobs)
function PathCard({ path, isBest }) {
  let scoreText = 'More information required'
  if (!path.hasData) {
    scoreText = 'No records available'
  } else if (path.score !== null) {
    scoreText = 'About ' + path.score + '%'
  }

  return (
    <div className={'card gf-card h-100' + (isBest ? ' gf-best' : '')} data-testid={'path-' + path.key}>
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-start">
          <h3 className="h5">{path.title}</h3>
          {isBest && <span className="badge text-bg-success">Best match</span>}
        </div>

        <p className="fs-4 mb-1 gf-serif">
          {scoreText} {path.score !== null && <small className="fs-6 text-secondary">{path.label}</small>}
        </p>
        {path.score !== null && (
          <>
            <div className="progress mb-1" role="progressbar" aria-label={path.title + ' match'} aria-valuenow={path.score} aria-valuemin="0" aria-valuemax="100">
              <div className="progress-bar" style={{ width: path.score + '%' }}></div>
            </div>
            <small className="text-secondary">Based on {path.availableWeight} of 100 weight points that could be checked.</small>
          </>
        )}

        <h4 className="h6 mt-3">How the score was worked out</h4>
        <div className="gf-table-wrap">
          <table className="table table-sm small">
            <thead>
              <tr>
                <th>Factor</th>
                <th>Weight</th>
                <th>Result</th>
              </tr>
            </thead>
            <tbody>
              {path.factors.map((factor) => (
                <tr key={factor.key}>
                  <td>{factor.name}</td>
                  <td>{factor.weight}%</td>
                  <td>{factor.note}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {path.important.length > 0 && (
          <>
            <h4 className="h6">Important requirements (from the listed records)</h4>
            <ul className="small">
              {path.important.map((item, index) => (
                <li key={index} className="mb-1">
                  <strong>{item.text}</strong> <StatusBadge kind={item.statusClass}>{item.statusText}</StatusBadge>
                  <br />
                  <span className="text-secondary">{item.details}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {path.matchingSkills.length > 0 && (
          <>
            <h4 className="h6">Matching skills</h4>
            <p>
              {path.matchingSkills.map((skill) => (
                <span key={skill} className="badge text-bg-success me-1">{skill}</span>
              ))}
            </p>
          </>
        )}

        {path.key === 'private' && path.hasData && path.missingSkills.length > 0 && (
          <>
            <h4 className="h6">Missing skills</h4>
            <p>
              {path.missingSkills.map((skill) => (
                <span key={skill} className="badge text-bg-warning me-1">{skill}</span>
              ))}
            </p>
          </>
        )}

        {path.missing.length > 0 && (
          <>
            <h4 className="h6">Missing requirements</h4>
            <ul className="small">
              {path.missing.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ul>
          </>
        )}

        {path.hasData && path.verify.length > 0 && (
          <>
            <h4 className="h6">Conditions that still need verification</h4>
            <ul className="small mb-0">
              {path.verify.map((text, index) => (
                <li key={index}>{text}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  )
}

export default PathCard
