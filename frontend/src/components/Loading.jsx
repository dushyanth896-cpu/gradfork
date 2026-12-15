function Loading({ text }) {
  return (
    <div className="text-center text-secondary py-5" role="status">
      <div className="spinner-border spinner-border-sm me-2" aria-hidden="true"></div>
      {text || 'Loading...'}
    </div>
  )
}

export default Loading
