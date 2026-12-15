// Bootstrap alerts for success / error / info. Shows nothing when there is no text.
function Message({ success, error, info, onClose }) {
  return (
    <>
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="alert alert-success alert-dismissible" role="status">
          {success}
          {onClose && <button type="button" className="btn-close" aria-label="Close" onClick={onClose}></button>}
        </div>
      )}
      {info && (
        <div className="alert alert-info" role="status">
          {info}
        </div>
      )}
    </>
  )
}

export default Message
